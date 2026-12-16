import { extractYoutubeEmbedUrl } from "@/lib/utils";

export default function AboutVideo({ enabled, url, title }: {enabled:boolean;url:string;title?:string}) {
  const video = enabled && extractYoutubeEmbedUrl(url);
  if (!video) return null;
  const label = title || "About SEEYAM";
  return <section className="mx-auto max-w-5xl p-6">
    <h2 className="mb-4 text-2xl font-bold">{label}</h2>
    <iframe src={video} title={label} className="aspect-video w-full rounded-xl" loading="lazy" allowFullScreen />
  </section>;
}
