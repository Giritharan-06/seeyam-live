"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ChartNoAxesColumnIncreasing, Database, Globe2, Megaphone, Search, ShoppingBag, TrendingUp } from "lucide-react";
import styles from "./HomeScrollFilm.module.css";

const products = [["Shoes", 40], ["Bags", 80], ["Shirts", 60]] as const;
const reach = [["Reached", "2,000"], ["Visitors", "200"], ["Sign-ups", "20"]] as const;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
function fade(value: number, start: number, end: number) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export default function HomeScrollFilm() {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame: number | null = null;

    const paint = () => {
      frame = null;
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const bounds = runway.getBoundingClientRect();
      const raw = clamp((top - bounds.top) / Math.max(1, bounds.height - stage.offsetHeight));
      const p = preference.matches ? .39 : raw;
      const dive = fade(p, .03, .35);
      const analytics = fade(p, .18, .34);
      const marketing = fade(p, .46, .68);
      const ending = fade(p, .82, .97);
      const values = { p, dive, intro: 1 - analytics, analytics: analytics * (1 - marketing), marketing: marketing * (1 - ending), ending, bars: fade(p, .23, .44), signals: fade(p, .55, .79) };
      for (const [key, value] of Object.entries(values)) stage.style.setProperty(`--${key}`, String(value));
      stage.dataset.phase = p < .26 ? "opening" : p < .57 ? "analytics" : p < .90 ? "marketing" : "closing";
    };

    const schedule = () => {
      if (visible && frame === null) frame = requestAnimationFrame(paint);
    };
    const preferenceChanged = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      paint();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); });
    observer.observe(runway);
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", preferenceChanged);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", preferenceChanged);
    };
  }, []);

  return (
    <section className={styles.film} aria-label="SEEYAM Data Analytics and Digital Marketing showcase">
      <p className="sr-only">A SEEYAM learning example starts with sales data, shows how to find the top-selling product, and then follows a digital campaign through reach, site visits and sign-ups.</p>
      <div id="analytics-student-journey" className={styles.runway} ref={runwayRef}>
        <span id="marketing-student-journey" className={styles.anchor} aria-hidden="true" />
        <div className={styles.stage} ref={stageRef} data-seeyam-film aria-hidden="true">
          <div className={styles.room} />
          <div className={styles.device}>
            <div className={styles.bezel} />
            <div className={styles.deviceFoot} />
          </div>
          <div className={styles.ribbons}><i /><i /><i /></div>
          <div className={styles.composition}>
            <div className={styles.brand}>SEEYAM</div>
            <div className={`${styles.shot} ${styles.intro}`}>
              <div><span>DATA ANALYTICS &amp; DIGITAL MARKETING</span><strong>Find the story<br />behind the numbers.</strong></div>
              <div className={styles.previewPlot}>{[25, 43, 39, 55, 68, 59, 84, 96].map(value => <i key={value} style={{ height: `${value}%` }} />)}</div>
            </div>
            <div className={`${styles.shot} ${styles.analytics}`}>
              <div className={styles.headline}><Database /> Turn raw data into <em>business insights.</em></div>
              <div className={styles.analyticsArt}>
                <div className={styles.plot}>
                  {products.map(([label, value], index) => <div key={label}><i style={{ height: `${value}%`, "--i": index } as CSSProperties}><b>{value}</b></i><span>{label}</span></div>)}
                </div>
                <div className={styles.insight}><ShoppingBag /><b>80</b><span>Bags sold</span></div>
              </div>
              <div className={styles.tools}><span>Excel</span><span>SQL</span><span>Python</span><span>Power BI</span></div>
            </div>
            <div className={`${styles.shot} ${styles.marketing}`}>
              <div className={styles.globe}><Globe2 strokeWidth={.65} /><i /><i /></div>
              <div className={styles.headline}><Megaphone /> Build visibility. <em>Measure the impact.</em></div>
              <div className={styles.query}><Search /> SEO <i /> Data Analytics course in Chennai</div>
              <div className={styles.metrics}>
                {reach.map(([label, value], index) => <div key={label} style={{ "--i": index } as CSSProperties}><b>{value}</b><span>{label}</span></div>)}
              </div>
              <span className={styles.sample}>Example campaign</span>
            </div>
            <div className={`${styles.shot} ${styles.ending}`}>
              <div className={styles.closingIcon}><TrendingUp /><ChartNoAxesColumnIncreasing /></div>
              <strong>Build your next skill.<br /><em>Make your next move.</em></strong>
              <span>Data Analytics &amp; Digital Marketing</span>
            </div>
          </div>
          <div className={styles.progress}><i /></div>
        </div>
      </div>
      <div className={styles.links}>
        <Link href="/data-analytics-course-in-chennai">Explore Data Analytics <ArrowRight size={16} aria-hidden="true" /></Link>
        <Link href="/digital-marketing-course-in-chennai">Explore Digital Marketing <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
