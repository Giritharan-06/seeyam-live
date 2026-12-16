import "server-only";
import { displayBrand } from "./display-brand";
import type { Metadata } from "next";
import { readSeo } from "./seo-store";
import { parseStructuredData, publicPath, type SeoTarget } from "./seo-fields";
import { getAllPages } from "./wordpress";
import { publicCatalog } from "./public-catalog";
import { BLOG_POSTS } from "./blog-data";
import { decodeHtml } from "./utils";
import { chennaiCourses } from "./chennai-courses";
import { SITE_ORIGIN } from "./site-url";

export const siteOrigin = SITE_ORIGIN;
export const absoluteUrl = (path: string) => new URL(path, siteOrigin).href;

const staticTargets: SeoTarget[] = [
  { path: "/", title: "Software Training Institute in Chennai | SEEYAM", description: "Learn Data Analytics and Digital Marketing at SEEYAM in Thoraipakkam, Chennai. Compare classroom and live online IT courses across Tamil Nadu." },
  { path: "/gallery", title: "Chennai Training Campus Gallery", description: "Browse photos from SEEYAM’s training sessions and campus events in Chennai." },
  { path: "/trainers", title: "Meet Our Analytics and Marketing Trainers in Chennai", description: "Meet the people who teach Data Analytics and Digital Marketing at SEEYAM in Chennai and live online." },
  { path: "/about", title: "About SEEYAM’s IT Training Institute in Chennai", description: "Learn how SEEYAM teaches software and digital skills through hands-on projects, mentoring and career preparation in Chennai." },
  { path: "/courses", title: "IT Courses in Chennai and Online in Tamil Nadu", description: "Compare Data Analytics and Digital Marketing courses in Chennai. Explore syllabuses, live online options and placement assistance for graduates." },
  { path: "/placements", title: "IT Course Placement Assistance in Chennai", description: "Explore SEEYAM’s career support in Chennai, including résumé preparation, interview practice and student career stories." },
  { path: "/branches", title: "IT Training Campus in Thoraipakkam, Chennai", description: "Find SEEYAM’s Chennai campus on OMR in Thoraipakkam. Get directions and ask about classroom training and campus visits." },
  { path: "/reviews", title: "Student Reviews of SEEYAM Chennai", description: "Read what learners say about SEEYAM’s courses, mentors and career preparation in Chennai and online." },
  { path: "/blog", title: "Data Analytics and Digital Marketing Career Guides", description: "Read practical learning and career guides for data analysts and digital marketers in Chennai and across Tamil Nadu." },
  { path: "/resources", title: "Free Résumé Templates and Interview Practice", description: "Download editable Word résumés and practise Data Analytics, SQL, Power BI and Digital Marketing interview questions. Free resources from SEEYAM Chennai." },
  { path: "/resources/sql-compiler", title: "Free Online SQL Compiler and Practice Lab", description: "Practise joins, aggregations and window functions in a browser-based SQL editor with sample datasets from SEEYAM Chennai." },
  { path: "/contact", title: "Contact SEEYAM Admissions in Chennai", description: "Ask SEEYAM’s Chennai admissions team about course fees, classroom and live online options, upcoming batches or a campus visit." },
  ...Object.values(chennaiCourses).map(({ path, title, description }) => ({ path, title, description })),
].map(target => ({ ...target, kind: "page" }));

const staticTopics: Readonly<Record<string, string[]>> = {
  "/": ["software training institute in Chennai", "IT training institute in Chennai", "professional training institute Chennai"],
  "/courses": ["IT courses in Chennai", "IT courses for freshers in Chennai", "IT courses after graduation in Chennai", "online IT courses Tamil Nadu", "IT courses with placement assistance Chennai"],
  "/about": ["IT training in Thoraipakkam", "software skills training Chennai"],
  "/gallery": ["SEEYAM Chennai campus photos", "Thoraipakkam classroom training"],
  "/trainers": ["data analytics trainers Chennai", "digital marketing mentors Chennai"],
  "/placements": ["IT courses with placement assistance Chennai", "mock interview preparation Chennai"],
  "/branches": ["Chennai training campus", "Thoraipakkam IT training institute"],
  "/reviews": ["SEEYAM Chennai reviews", "SEEYAM learner experiences"],
  "/blog": ["data analytics for beginners", "digital marketing for beginners", "IT career guides Tamil Nadu"],
  "/resources": ["data analyst résumé template", "digital marketing interview questions", "Power BI interview practice", "SQL interview practice"],
  "/resources/sql-compiler": ["online SQL compiler", "SQL query practice", "SQL for data analytics"],
  "/contact": ["SEEYAM Chennai contact", "IT course fees Chennai", "Thoraipakkam training admissions"],
};

export async function getSeoTargets(): Promise<SeoTarget[]> {
  const [courses, branches, pages] = await Promise.all([publicCatalog.getCourses(), publicCatalog.getBranches(), getAllPages()]);
  const targets: SeoTarget[] = [
    ...staticTargets,
    ...courses.map(course => ({ path: "/courses/" + course.slug, kind: "course" as const, title: course.title + " Training & Certification Course", description: course.summary })),
    ...branches.map(branch => ({ path: "/branches/" + branch.slug, kind: "campus" as const, title: branch.name + " Campus (" + branch.city + ")", description: branch.address })),
    ...BLOG_POSTS.map(post => ({ path: "/blog/" + post.slug, kind: "blog" as const, title: post.title, description: post.summary, modified: post.publishedDate })),
  ];
  const known = new Set(targets.map(target => target.path));
  for (const page of pages) {
    const path = "/" + page.slug;
    if (known.has(path) || ["/admin", "/api"].includes(path)) continue;
    const media = page._embedded?.["wp:featuredmedia"]?.[0];
    targets.push({ path, kind: "page", title: plainText(page.title.rendered), description: plainText(page.excerpt?.rendered || ""), image: media?.source_url, imageAlt: media?.alt_text, modified: page.modified_gmt && page.modified_gmt + "Z" });
    known.add(path);
  }
  return targets.filter(target => publicPath.safeParse(target.path).success);
}

export function plainText(html: string) {
  return decodeHtml(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

export async function getPageSeo(path: string) {
  return displayBrand((await readSeo())?.pages.find(page => page.path === path)?.fields);
}

export async function getStaticSeoMetadata(path: string) {
  const target = staticTargets.find(page => page.path === path);
  if (!target) throw new Error("Missing SEO defaults for " + path);
  const guide = Object.values(chennaiCourses).find(course => course.path === path);
  return withPageSeo(path, target, {
    keywords: guide ? [...guide.keywords] : staticTopics[path],
    openGraph: guide ? { images: [{ url: absoluteUrl(guide.image) }] } : undefined,
  });
}

export async function withPageSeo(path: string, defaults: { title: string; description: string }, base: Metadata = {}): Promise<Metadata> {
  const fields = await getPageSeo(path);
  const title = fields?.title || defaults.title;
  const description = fields?.description || defaults.description;
  const canonical = absoluteUrl(fields?.canonical || path);
  const index = fields?.indexing !== "noindex";
  const follow = fields?.follow !== "nofollow";
  const image = fields?.socialImage ? [{ url: absoluteUrl(fields.socialImage), alt: fields.imageAlt || undefined }] : undefined;
  const fallbackImages = base.openGraph?.images;
  const featuredImages = Array.isArray(fallbackImages) && fields?.imageAlt
    ? fallbackImages.map(item => typeof item === "object" && "url" in item ? { ...item, alt: fields.imageAlt } : item)
    : fallbackImages;
  const socialTitle = fields?.ogTitle || title;
  const socialDescription = fields?.ogDescription || description;
  const twitterImages = fields?.twitterImage ? [{url:absoluteUrl(fields.twitterImage),alt:fields.imageAlt || undefined}] : image || featuredImages;

  return {
    ...base,
    title: fields?.title || path === "/" ? { absolute: title } : title,
    description,
    keywords: fields?.focusKeywords ? fields.focusKeywords.split(",").map(keyword => keyword.trim()).filter(Boolean) : base.keywords || [defaults.title],
    alternates: { ...base.alternates, canonical },
    robots: { index, follow, googleBot: { index, follow } },
    openGraph: {
      type: "website", siteName: "SEEYAM", locale: "en_IN",
      ...base.openGraph, url: canonical, title: socialTitle, description: socialDescription,
      images: image || featuredImages,
    },
    twitter: { card: twitterImages ? "summary_large_image" : "summary", title: fields?.twitterTitle || socialTitle, description: fields?.twitterDescription || socialDescription, images: twitterImages },
  };
}

export async function getPageJsonLd(path: string) {
  const value = (await getPageSeo(path))?.structuredData;
  return value ? JSON.stringify(parseStructuredData(value)).replace(/</g, "\\u003c") : undefined;
}
