const fs = require("node:fs/promises");
const path = require("node:path");
const JSZip = require("jszip");

const templates = {
  "fresher-resume": {
    title: "Entry-level candidate",
    summary: "[Degree and graduation year] with hands-on experience in [two relevant skills]. Seeking a [target role] where I can contribute to [type of work].",
    skills: "[Role-specific tools] | [Technical skills] | [Languages, if relevant]",
    project: "[Project name] — [Coursework, volunteer work or personal project]",
    bullets: ["Solved [problem] by [action taken using a specific skill].", "Created [deliverable] and validated it using [method]. Add a link if the work is shareable."],
    experience: "[Organisation] — [Internship, campus role or volunteer work] | [Dates]",
  },
  "data-analyst-resume": {
    title: "Data analyst",
    summary: "[Graduate or analyst] with experience preparing data, writing SQL and presenting insights with [reporting tool].",
    skills: "[SQL dialect] | [Excel] | [Power BI, Tableau or Python] | [Data cleaning and reporting]",
    project: "[Sales performance dashboard] — [Portfolio URL]",
    bullets: ["Joined [data sources] with SQL, checked row counts and reconciled [metric] with the source.", "Built [dashboard or analysis] to answer [business question] and explained [decision or verified result]."],
    experience: "[Organisation] — [Analytics role, internship or relevant volunteer work] | [Dates]",
  },
  "digital-marketing-resume": {
    title: "Digital marketing candidate",
    summary: "[Graduate or marketer] with practical experience in [SEO, paid media or analytics] and an interest in [target campaign outcome].",
    skills: "[SEO tools] | [Google Ads or Meta Ads] | [GA4] | [Reporting and campaign measurement]",
    project: "[Landing-page or campaign case study] — [Portfolio URL]",
    bullets: ["Identified [audience], defined [goal] and planned [channel, landing page and message].", "Measured [metric] over [period] and proposed [next action]. Clearly label simulated campaigns."],
    experience: "[Organisation] — [Marketing role, internship or relevant volunteer work] | [Dates]",
  },
  "full-stack-resume": {
    title: "Full-stack developer",
    summary: "[Graduate or developer] with hands-on experience building and testing [type of application].",
    skills: "[Frontend] | [Backend] | [Database] | [Testing and deployment tools]",
    project: "[Application name] — [Repository or demo URL]",
    bullets: ["Built [feature] and designed [API or database component] to support [user workflow].", "Verified [edge cases] with [test approach] and deployed the application to [environment]."],
    experience: "[Organisation] — [Developer role or internship] | [Dates]",
  },
  "cloud-devops-resume": {
    title: "Cloud and DevOps candidate",
    summary: "[Graduate or engineer] with experience in [cloud platform] and interest in reliable, repeatable deployment.",
    skills: "[Cloud platform] | [Linux] | [CI/CD] | [Infrastructure as code] | [Monitoring]",
    project: "[Deployment or infrastructure project] — [Repository URL]",
    bullets: ["Automated [build, deployment or provisioning step] with [tool].", "Validated the rollout with [health checks] and documented [rollback or recovery process]."],
    experience: "[Organisation] — [Cloud role, internship or volunteer work] | [Dates]",
  },
};

const xml = (value) => value.replace(/[<>&]/g, character => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[character]);
const ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const paragraph = (text, style) =>
  `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}<w:r><w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`;

async function writeTemplate(out, slug, template) {
  const zip = new JSZip();
  zip.file("[Content_Types].xml", '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  const rel = (type, target) => `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/></Relationships>`;
  zip.file("_rels/.rels", rel("officeDocument", "word/document.xml"));
  zip.file("word/_rels/document.xml.rels", rel("styles", "styles.xml"));
  zip.file("word/styles.xml", `<w:styles xmlns:w="${ns}"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:after="95"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="42"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="220" w:after="80"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style></w:styles>`);
  const body = [
    paragraph("[Your full name]", "Title"),
    paragraph(template.title),
    paragraph("[City] | [Phone] | [Email] | [LinkedIn or portfolio]"),
    paragraph("Professional summary", "Heading1"), paragraph(template.summary),
    paragraph("Skills", "Heading1"), paragraph(template.skills),
    paragraph("Projects", "Heading1"), paragraph(template.project),
    ...template.bullets.map(item => paragraph("• " + item)),
    paragraph("Experience", "Heading1"), paragraph(template.experience),
    paragraph("• [Action you took] using [skill], resulting in [evidence of impact]."),
    paragraph("Education", "Heading1"), paragraph("[Degree] — [Institution] | [Graduation year]"),
    paragraph("Certifications", "Heading1"), paragraph("[Relevant certification] — [Issuer], [Year]"),
  ].join("");
  zip.file("word/document.xml", `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="${ns}"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1040" w:right="1050" w:bottom="1040" w:left="1050"/></w:sectPr></w:body></w:document>`);
  await fs.writeFile(path.join(out, slug + ".docx"), await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

async function main() {
  const out = path.join(__dirname, "..", "public", "resources", "resumes");
  await fs.mkdir(out, { recursive: true });
  await Promise.all(Object.entries(templates).map(([slug, template]) => writeTemplate(out, slug, template)));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
