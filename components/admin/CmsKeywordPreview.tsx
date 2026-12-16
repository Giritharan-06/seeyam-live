import type { Values } from "@/lib/cms/fields";

export default function CmsKeywordPreview({ values, keywords }: {values:Values;keywords:string[]}) {
  const terms = [...new Set(keywords.map(word=>word.trim().toLowerCase()).filter(Boolean))].slice(0,20);
  if (!terms.length) return null;
  const escaped = terms.toSorted((a,b)=>b.length-a.length).map(term=>term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
  const matches = new RegExp("("+escaped.join("|")+")","giu");
  const chunks = ["headline","headlineAccent","title","intro","description","summary","bodyHeading","body","faqs","mission","vision","syllabus"].flatMap(key=>values[key]?[values[key]]:[]);
  return <section className="mx-auto my-5 max-w-6xl space-y-2 rounded-xl border bg-white p-5">
    <h2 className="font-bold">SEO keyword preview</h2>
    <p className="text-sm"><mark className="bg-amber-200">Primary</mark> · <mark className="bg-sky-200">Secondary</mark></p>
    {chunks.length ? chunks.map((chunk,index)=><p key={index} className="whitespace-pre-wrap break-words">
      {chunk.split(matches).map((part,position)=>position%2===0?part:<mark key={position} className={part.toLowerCase()===terms[0]?"bg-amber-200":"bg-sky-200"}>{part}</mark>)}
    </p>) : <p>No text fields to scan.</p>}
  </section>;
}
