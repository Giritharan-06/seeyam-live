"use client";

import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, CalendarCheck, Layers, ShieldCheck } from "lucide-react";
import { usePlatformData } from "./PlatformDataContext";
import { useLeadModal } from "./LeadModalContext";
import styles from "./Hero.module.css";

const trainingPhoto = "/images/redesign/hero-training-learners.webp";
const trainingPhotoMobile = "/images/redesign/hero-training-learners-640.webp";
const trainingPhotoAlt = "Three learners wearing glasses at a laptop in a SEEYAM training room";
const builtInHeroImages = new Set([
  "/images/redesign/hero-character-3d.webp",
  "/images/redesign/hero-training-team.webp",
  "/images/redesign/hero-training-team-640.webp",
  trainingPhoto,
  trainingPhotoMobile,
]);

export default function Hero() {
  const { cms } = usePlatformData();
  const { openLeadModal } = useLeadModal();
  const home = cms?.find(item => item.kind === "home")?.values;
  const demoLabel = home?.cta || "Book a Free Demo";
  const tagline = home?.intro && home.intro !== "Build your career in" ? home.intro : "Practical training. Career support.";
  const analytics = home?.analytics || "Data Analytics";
  const marketing = (home?.marketing || "Digital Marketing").replace(/[.!?]+$/, "");
  const description = home?.description || `Build skills in ${analytics} with Power BI, SQL and Python, or explore ${marketing} with SEO and paid ads. Learn through projects with guidance from mentors.`;
  const imageOverride = home?.image;
  const customImage = imageOverride && !builtInHeroImages.has(imageOverride) ? imageOverride : undefined;
  return (
    <section className={`hero-section premiere-hero ${styles.hero}`}
      style={home?.background ? {backgroundImage:`url(${JSON.stringify(home.background)})`,backgroundSize:"cover",backgroundPosition:"center"}:undefined}>
      <div className="premiere-container premiere-hero-content">
        <div className="premiere-hero-copy">
          <h1 className="text-[clamp(2.05rem,4.25vw,3.85rem)] font-black leading-[1.04] tracking-tight">
            {home?.headline || "Software Training"}
            <span className={styles.headingAccent}>
              {home?.headlineAccent || "Institute in Chennai"}
            </span>
          </h1>
          <p className="mt-5 text-base font-bold sm:text-xl">{tagline}</p>
          <p className="mt-2 max-w-[31rem] text-sm leading-relaxed sm:text-base">{description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="premiere-primary" href={home?.secondaryUrl || "/courses"}>{home?.secondary || "Explore Courses"} <ArrowRight size={17} aria-hidden="true" /></Link>
            {home?.href ? (
              <a className="premiere-outline" href={home.href}><CalendarCheck size={17} aria-hidden="true" /> {demoLabel}</a>
            ) : (
              <button type="button" className="premiere-outline" onClick={() => openLeadModal(undefined, undefined, "DEMO_VIDEO")}><CalendarCheck size={17} aria-hidden="true" /> {demoLabel}</button>
            )}
          </div>
          <ul className={styles.highlights} aria-label="Training highlights">
            <li><BriefcaseBusiness aria-hidden="true" /><span>Industry Mentors</span></li>
            <li><Layers aria-hidden="true" /><span>Real Projects</span></li>
            <li><ShieldCheck aria-hidden="true" /><span>Placement Support</span></li>
          </ul>
        </div>
        <picture className={styles.photo}>
          {!customImage && <source media="(max-width: 520px)" srcSet={`${trainingPhotoMobile} 640w, ${trainingPhoto} 1200w`} sizes="calc(100vw - 32px)" />}
          <img
            src={customImage || trainingPhoto}
            alt={customImage ? home?.imageAlt || "" : trainingPhotoAlt}
            width={1200}
            height={960}
            fetchPriority="high"
          />
        </picture>
      </div>
    </section>
  );
}
