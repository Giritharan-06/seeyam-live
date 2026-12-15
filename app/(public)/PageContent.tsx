"use client";

import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, GraduationCap, Headphones, Laptop, LibraryBig, MapPin } from "lucide-react";
import Hero from "@/components/Hero";
import HomeCourseCard from "@/components/HomeCourseCard";
import SkillAssessment from "@/components/SkillAssessment";
import ChennaiCourseLinks from "@/components/ChennaiCourseLinks";
import StudentCareerScroll from "@/components/StudentCareerScroll";
import OurStudentsPlacedAtPoster from "@/components/OurStudentsPlacedAtPoster";
import HomeCommunitySections from "@/components/HomeCommunitySections";
import { usePlatformData } from "@/components/PlatformDataContext";
import { useLeadModal } from "@/components/LeadModalContext";
import { lines, sections } from "@/lib/cms/fields";
import { decodeHtml } from "@/lib/utils";
import styles from "@/components/HomeLearning.module.css";

const shortcuts = [
  { title:"Learning formats", text:"Classroom and live online", href:"#learning-formats", icon:Laptop },
  { title:"Free learning resources", text:"Résumés, SQL and interview practice", href:"/resources", icon:LibraryBig },
  { title:"Chennai training campus", text:"Visit us in Thoraipakkam", href:"/branches", icon:MapPin },
  { title:"Free career counseling", text:"Talk through your next step", href:"/contact", icon:Headphones },
];

const openingSections: readonly string[] = ["hero", "journeys", "courses", "companies"];

export default function HomePage() {
  const { courses, branches, cms, loading } = usePlatformData();
  const { openLeadModal } = useLeadModal();
  const home = cms?.find(item => item.kind === "home")?.values;
  const featured = lines(home?.featured).flatMap(id => courses.filter(course => course.id === id));
  const highlights = lines(home?.highlights);
  const icons = [Laptop, GraduationCap, BriefcaseBusiness];
  const stats = lines(home?.statistics).map(row => row.split("|"));
  const blocks:Record<string,React.ReactNode> = {
    hero: <Hero/>,
    statistics: <section aria-label="Learning at Seeyam" className={`premiere-container ${styles.highlights}`}>
      {(stats.length ? stats : (highlights.length ? highlights : ["Hands-on projects","Classroom & online","Career guidance"]).map(label => [label])).map(([label,description],index) => {
        const Icon = icons[index % icons.length];
        return <div key={index} className={styles.highlight}><Icon size={20} aria-hidden="true"/><div><p>{label}</p>{description && <small>{description}</small>}</div></div>;
      })}
    </section>,
    courses: <section id="courses" className="premiere-container scroll-mt-24 py-12 sm:py-16">
      <header className="mb-7 text-center">
        <h2 className="premiere-section-title">Explore our analytics &amp; marketing programs</h2>
        <p className="mt-2 text-sm text-slate-600">Compare the tools, projects and learning options.</p>
      </header>
      <div className="mb-5"><ChennaiCourseLinks /></div>
      <div aria-busy={loading} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {(featured.length ? featured : courses).map(course => <HomeCourseCard key={course.id} course={course}/>)}
      </div>
      {!courses.length && !loading && <p className="text-center text-slate-600">No programs are currently listed.</p>}
      <div className="mt-7 text-center"><Link href="/courses" className="premiere-secondary">View all {courses.length} programs <ArrowRight size={16}/></Link></div>
    </section>,
    journeys: <><StudentCareerScroll variant="analytics"/><StudentCareerScroll variant="marketing"/><SkillAssessment /></>,
    companies: <OurStudentsPlacedAtPoster/>,
    community: <nav aria-label="Explore SEEYAM" className={`premiere-container ${styles.shortcuts}`}>
      {shortcuts.map(({title,text,href,icon:Icon}) =>
        <Link key={href} href={href} className={styles.shortcut}>
          <span className={styles.shortcutTop}>
            <span className={styles.icon}><Icon size={21} aria-hidden="true"/></span>
            <ArrowUpRight size={18} aria-hidden="true"/>
          </span>
          <span className={styles.shortcutCopy}><strong>{title}</strong><span>{text}</span></span>
        </Link>)}
    </nav>,
    stories: <HomeCommunitySections/>,
    campuses: <section id="campuses" aria-labelledby="home-campus-heading" className="premiere-container scroll-mt-28 pb-12">
      <div className={styles.campus}>
        <div className={styles.campusIntro}>
          <span className={styles.campusPin} aria-hidden="true"><MapPin size={54} strokeWidth={1.25}/></span>
          <h2 id="home-campus-heading" className="premiere-section-title">Visit our Chennai training campus</h2>
          <p>Explore classroom training and speak with admissions about your next batch.</p>
        </div>
        <div className={styles.campusLinks}>
          {branches.length ? branches.map(branch => <Link key={branch.id} href={"/branches/"+branch.slug} className={styles.campusLink}>
            <span className={styles.icon}><MapPin size={21} aria-hidden="true"/></span>
            <span><strong>{decodeHtml(branch.name)}</strong><small>{branch.city}</small></span>
            <ArrowUpRight size={19} aria-hidden="true" className={styles.linkArrow}/>
          </Link>) : <Link href="/branches" className={styles.resourceLink}>See campus details <ArrowRight size={17} aria-hidden="true"/></Link>}
        </div>
      </div>
    </section>,
    counseling: <section className="premiere-career">
      <div className="premiere-container flex flex-wrap items-center justify-between gap-6 py-9">
        <div><h2 className="text-2xl font-extrabold sm:text-3xl">Find the program that fits your goals.</h2><p className="mt-2 text-sm text-neutral-200">Talk through the curriculum, learning options and schedule before you enroll.</p></div>
        <button className="premiere-primary" onClick={() => openLeadModal(undefined, undefined, "DEMO_VIDEO")}>Book a free demo <ArrowRight size={16}/></button>
      </div>
    </section>,
  };
  const enabled = [...new Set((home ? lines(home.sections) : sections).flatMap(key => key === "community" ? ["community", "stories"] : [key]))];
  const order = [...openingSections.filter(key => enabled.includes(key)), ...enabled.filter(key => !openingSections.includes(key))];
  return <>{order.map(key => <Fragment key={key}>{blocks[key]}</Fragment>)}</>;
}
