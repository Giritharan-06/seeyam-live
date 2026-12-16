import "server-only";
import { createHash } from "node:crypto";
import { parse } from "node-html-parser";
import { publicPath } from "./seo-fields";
import { SITE_ORIGIN } from "./site-url";

export const auditSnapshotKey = "seoAuditLatest";
export type Finding = {id:string;path:string;severity:"High"|"Medium"|"Low";issue:string;fix:string};
export type AuditSnapshot = {at:string;paths:string[];findings:Finding[];linksChecked:number};

async function boundedHtml(response:Response) {
  if (!response.body || !response.headers.get("content-type")?.includes("text/html")) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let html="", length=0;
  try {
    for (;;) {
      const item = await reader.read();
      if (item.done) return html+decoder.decode();
      length+=item.value.byteLength;
      if(length>2_000_000) throw new Error("HTML too large");
      html+=decoder.decode(item.value,{stream:true});
    }
  } finally { await reader.cancel().catch(()=>undefined); }
}

export async function auditPublicPages(paths:string[]):Promise<AuditSnapshot> {
  const base = new URL(process.env.CMS_PUBLIC_ORIGIN || SITE_ORIGIN);
  const canonicalOrigin = new URL(SITE_ORIGIN).origin;
  const findings:Finding[]=[];
  const internal = new Map<string,Set<string>>();
  const metadata = { title:new Map<string,string>(), description:new Map<string,string>() };
  const add=(path:string,severity:Finding["severity"],issue:string,fix:string)=>
    findings.push({id:createHash("sha256").update(path+"|"+issue).digest("hex").slice(0,24),path,severity,issue,fix});
  async function request(path:string, method="GET") {
    return fetch(new URL(path,base),{method,redirect:"manual",cache:"no-store",signal:AbortSignal.timeout(3000)});
  }
  for (const path of paths.slice(0,8)) {
    try {
      const response = await request(path);
      if (response.status>=300 && response.status<400) {
        const target = new URL(response.headers.get("location") || path,base);
        if (target.origin===base.origin && publicPath.safeParse(target.pathname).success) {
          const next = await request(target.pathname,"HEAD");
          if (next.status>=300 && next.status<400) add(path,"High","Redirect chain","Point the source directly at its final destination.");
          if (next.status>=400) add(path,"High","Redirect destination returns "+next.status,"Choose a published destination.");
        }
        add(path,"Low","Page redirects ("+response.status+")","Keep redirect sources out of sitemap and update internal links.");
        continue;
      }
      if (!response.ok) { add(path,"High","HTTP "+response.status,"Restore working content or use a redirect."); continue; }
      const html=await boundedHtml(response);
      if (!html) { add(path,"Medium","HTML unavailable","Check the route and its Content-Type header."); continue; }
      const tree=parse(html);
      const title=tree.querySelector("title")?.text.trim() || "";
      const description=tree.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() || "";
      for (const [key,value] of [["title",title],["description",description]] as const) {
        if (!value) {add(path,"High","Missing "+key,"Add a unique page "+key+" in SEO Manager.");continue;}
        const normalized=value.toLowerCase().replace(/\s+/g," ");
        const existing=metadata[key].get(normalized);
        if(existing && existing!==path)add(path,"Medium","Duplicate "+key+" with "+existing,"Write distinct metadata for this page.");
        metadata[key].set(normalized,path);
      }
      const canonicals=tree.querySelectorAll('link[rel="canonical"]');
      const canonical=canonicals[0]?.getAttribute("href");
      if (!canonical || canonicals.length!==1) add(path,"High","Missing or multiple canonical tags","Publish exactly one canonical URL.");
      else if(new URL(canonical,canonicalOrigin).href!==new URL(path,canonicalOrigin).href)
        add(path,"Medium","Canonical points to another URL","Confirm consolidation is intentional and align sitemap and links.");
      const robots=tree.querySelector('meta[name="robots"]')?.getAttribute("content") || "";
      if(/\bnoindex\b/i.test(robots))add(path,"Medium","Page is noindex","Confirm this page should stay out of search.");
      const headings=tree.querySelectorAll("h1,h2,h3,h4,h5,h6");
      if(headings.filter(heading=>heading.tagName==="H1").length!==1)add(path,"Medium","Page needs one main H1","Use one unique H1 and nest supporting headings.");
      if(headings.some((heading,i)=>i>0 && Number(heading.tagName[1])>Number(headings[i-1].tagName[1])+1))
        add(path,"Low","Heading level skipped","Review the heading hierarchy.");
      const images=tree.querySelectorAll("img");
      if(images.some(image=>image.getAttribute("alt")===undefined))add(path,"Medium","Image alt attribute missing","Describe informative images and use an empty alt for decorative images.");
      if(images.some(image=>!image.getAttribute("width") && !image.getAttribute("height")))add(path,"Low","Image dimensions to review","Reserve space with width/height or a fixed aspect ratio.");
      if(images.slice(1).some(image=>image.getAttribute("loading")!=="lazy" && image.getAttribute("fetchpriority")!=="high"))
        add(path,"Low","Below-the-fold image loading to review","Lazy-load off-screen content and reserve eager loading for visible images.");
      if(images.some(image=>/\.(png|jpe?g)(?:[?#]|$)/i.test(image.getAttribute("src") || "")))
        add(path,"Low","Image compression candidates","Check image bytes and convert large photographic assets to WebP or AVIF when appropriate.");
      if(images.some(image=>/\/(IMG_|DSC|Screenshot)/i.test(image.getAttribute("src") || "")))
        add(path,"Low","Generic image file names","Use descriptive file names when replacing editorial images.");
      if(tree.querySelectorAll("video").some(video=>!video.getAttribute("poster")))
        add(path,"Low","Video poster to review","Add a representative preview image for the video.");
      const main=tree.querySelector("main");
      if(main && main.text.trim().split(/\s+/).length<100)
        add(path,"Low","Short main content","Check whether the page answers the visitor’s question and offers a useful next step.");
      if(path.startsWith("/courses/") && !headings.some(heading=>/syllabus|curriculum|what you.ll learn/i.test(heading.text)))
        add(path,"Medium","Course syllabus heading missing","Publish the syllabus and expected learning outcomes.");
      if(path.includes("course-in-chennai") && !headings.some(heading=>/faq|frequently asked/i.test(heading.text)))
        add(path,"Low","Course FAQ to review","Answer common real questions about the Chennai course where useful.");
      for (const anchor of tree.querySelectorAll("a[href]")) {
        try {
          const target=new URL(anchor.getAttribute("href") || "",new URL(path,base));
          if (![base.origin,canonicalOrigin].includes(target.origin) || !publicPath.safeParse(target.pathname).success || target.pathname===path)continue;
          if (!internal.has(target.pathname))internal.set(target.pathname,new Set());
          internal.get(target.pathname)!.add(path);
        } catch { /* malformed link is ignored */ }
      }
    } catch { add(path,"High","Could not inspect page","Check website availability and the configured audit origin."); }
  }
  const links=[...internal].slice(0,30);
  for(let index=0;index<links.length;index+=5){
    await Promise.all(links.slice(index,index+5).map(async ([target,sources])=>{
      const status=await request(target,"HEAD").then(result=>result.status).catch(()=>0);
      if(status>=400)for(const source of sources)add(source,"High","Broken internal link to "+target,"Update or remove the link.");
      else if(status>=300)for(const source of sources)add(source,"Low","Internal link redirects "+target,"Link directly to the final URL.");
    }));
  }
  return {at:new Date().toISOString(),paths,findings,linksChecked:links.length};
}
