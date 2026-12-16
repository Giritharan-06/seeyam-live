import PageContent from "./PageContent";
import PageStructuredData from "@/components/PageStructuredData";
import { getStaticSeoMetadata } from "@/lib/seo";

const path = "/about";

export function generateMetadata() {
  return getStaticSeoMetadata(path);
}

export const dynamic = "force-dynamic";
import { getHeroMedia } from "@/actions/media";
import AboutVideo from "@/components/AboutVideo";
import { publishedItems } from "@/lib/cms/store";
export default async function Page() {
  const [media,items] = await Promise.all([getHeroMedia().catch(()=>null),publishedItems()]);
  const about = items.find(item=>item.kind==="about")?.values;
  const controlled = about?.videoEnabled === "true" || about?.videoEnabled === "false";
  const enabled = controlled ? about?.videoEnabled === "true" : Boolean(media?.showOnAbout);
  const url = (controlled ? about?.videoUrl : media?.youtubeUrl) || "";
  return (
    <>
      <PageStructuredData path={path} />
      <PageContent />
      {enabled && url && <AboutVideo enabled url={url} title={controlled ? about?.videoTitle : media?.title} />}
    </>
  );
}
