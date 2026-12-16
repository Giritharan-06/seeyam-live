import JSZip from "jszip";

export function csvCell(value: string) {
  const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export async function leadWorkbook(rows: string[][]) {
  const archive = new JSZip();
  const metadata = 'http://schemas.openxmlformats.org';
  const relationship = metadata + '/officeDocument/2006/relationships';
  archive.file('[Content_Types].xml', `<Types xmlns="${metadata}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  const relationships = (type: string, target: string) => `<Relationships xmlns="${metadata}/package/2006/relationships"><Relationship Id="rId1" Type="${relationship}/${type}" Target="${target}"/></Relationships>`;
  archive.file('_rels/.rels', relationships('officeDocument', 'xl/workbook.xml'));
  archive.file('xl/_rels/workbook.xml.rels', relationships('worksheet', 'worksheets/sheet1.xml'));
  const namespace = metadata + '/spreadsheetml/2006/main';
  archive.file('xl/workbook.xml', `<workbook xmlns="${namespace}" xmlns:r="${relationship}"><sheets><sheet name="Leads" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  const encode = (value: string) => value.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const content = rows.map(row => "<row>" + row.map(cell => `<c t="inlineStr"><is><t xml:space="preserve">${encode(cell)}</t></is></c>`).join("") + "</row>").join("");
  archive.file('xl/worksheets/sheet1.xml', `<worksheet xmlns="${namespace}"><sheetData>${content}</sheetData></worksheet>`);
  return archive.generateAsync({type:"arraybuffer",compression:"DEFLATE"});
}
