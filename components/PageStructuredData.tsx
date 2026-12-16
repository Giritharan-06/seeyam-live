import { absoluteUrl, getPageJsonLd } from "@/lib/seo";

export default async function PageStructuredData({ path }: { path: string }) {
  const json = await getPageJsonLd(path);
  const [,parent,slug] = path.split("/");
  const labels:Record<string,string>={courses:"Courses",branches:"Campus",blog:"Blog"};
  const breadcrumbs=slug && labels[parent] && !json?.includes('"BreadcrumbList"') ? {
    "@context":"https://schema.org","@type":"BreadcrumbList",
    itemListElement:[["Home","/"],[labels[parent],"/"+parent],[slug.split("-").map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(" "),path]]
      .map(([name,url],index)=>({"@type":"ListItem",position:index+1,name,item:absoluteUrl(url)})),
  } : null;
  return <>
    {json && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />}
    {breadcrumbs && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbs).replace(/</g,"\\u003c")}} />}
  </>;
}
