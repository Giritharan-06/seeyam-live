import { lines } from "@/lib/cms/fields";
import type { Values } from "@/lib/cms/fields";

export default function EditorialSection({ value }: { value: Values }) {
  return (
    <section className="border-b border-orange-100 bg-orange-50/70">
      <div className={`mx-auto grid max-w-7xl items-center gap-6 px-5 py-8 sm:px-8 ${value.image ? "md:grid-cols-[3fr_2fr]" : ""}`}>
        <div className="min-w-0 space-y-3">
          <h2 className="break-words text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{value.title}</h2>
          {value.description && <p className="max-w-3xl whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{value.description}</p>}
          {value.bodyHeading && <h3 className="text-xl font-bold">{value.bodyHeading}</h3>}
          {value.body && <div className="max-w-3xl whitespace-pre-wrap break-words leading-7">{value.body}</div>}
          {value.cta && value.href && <a className="inline-flex rounded-lg bg-orange-800 px-4 py-2 text-sm font-semibold text-white" href={value.href}>{value.cta}</a>}
        </div>
        {value.image && <img className="aspect-video w-full rounded-xl object-cover" src={value.image} alt={value.imageAlt || ""} loading="lazy" />}
      </div>
      {lines(value.faqs).length > 0 && <div className="mx-auto max-w-7xl space-y-3 px-5 pb-8 sm:px-8">
        <h3 className="text-xl font-bold">Frequently asked questions</h3>
        {lines(value.faqs).map((row,index)=>{
          const separator=row.indexOf("|");
          return <details key={index} className="rounded border bg-white p-3"><summary>{row.slice(0,separator).trim()}</summary><p className="mt-2">{row.slice(separator+1).trim()}</p></details>;
        })}
      </div>}
    </section>
  );
}
