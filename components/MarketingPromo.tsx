"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./MarketingPromo.module.css";

const mediaDirectory = "/media/course-ad";
const cuts = [
  { file: "CourseAd_4K_3840x2160", screen: "(min-width: 1921px)" },
  { file: "CourseAd_FullHD_1920x1080", screen: "(min-width: 1024px)" },
  { file: "CourseAd_Square_1080x1080", screen: "(min-width: 601px)" },
  { file: "CourseAd_Portrait_1080x1920", screen: "all" },
] as const;

export default function MarketingPromo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasFrame, setHasFrame] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sizes = cuts.map(({ file, screen }) => ({ file, query: window.matchMedia(screen) }));
    let visible = false;

    function syncPlayback() {
      if (!video) return;
      if (motion.matches) {
        if (video.hasAttribute("src")) {
          video.pause();
          video.removeAttribute("src");
          video.load();
          setHasFrame(false);
        }
        return;
      }
      if (!visible || document.hidden) {
        video.pause();
        return;
      }

      const cut = sizes.find(({ query }) => query.matches) ?? sizes[sizes.length - 1];
      const source = `${mediaDirectory}/${cut.file}.mp4`;
      if (video.getAttribute("src") !== source) {
        setHasFrame(false);
        video.src = source;
      }
      if (video.paused) void video.play().catch(() => {});
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      syncPlayback();
    }, { threshold: 0.5 });

    video.muted = true;
    observer.observe(video);
    motion.addEventListener("change", syncPlayback);
    for (const { query } of sizes) query.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncPlayback);
      for (const { query } of sizes) query.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, []);

  return (
    <section id="digital-marketing-preview" aria-label="Digital Marketing course preview" className={`${styles.section} scroll-mt-20`}>
      <div className={styles.frame}>
        <picture>
          {cuts.map(({ file, screen }) => (
            <source key={file} media={screen} srcSet={`${mediaDirectory}/${file}-poster.jpg`} />
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${mediaDirectory}/CourseAd_FullHD_1920x1080-poster.jpg`}
            alt="SEEYAM Digital Marketing course preview" width={1200} height={675} loading="lazy" decoding="async" />
        </picture>
        <video ref={videoRef} muted playsInline loop preload="none" aria-hidden="true" disablePictureInPicture disableRemotePlayback
          data-playing={hasFrame} onPlaying={() => setHasFrame(true)} onError={() => setHasFrame(false)} />
      </div>
      <Link className="premiere-primary" href="/digital-marketing-course-in-chennai">
        Explore the Course <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </section>
  );
}
