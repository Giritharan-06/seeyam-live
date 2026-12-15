"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, GraduationCap, MessageSquareQuote, Star, TrendingUp, BookOpen, CalendarDays, Laptop, LibraryBig } from "lucide-react";
import { usePlatformData } from "@/components/PlatformDataContext";
import { useLeadModal } from "@/components/LeadModalContext";
import CompanyLogo from "@/components/CompanyLogo";
import { decodeHtml } from "@/lib/utils";
import styles from "./HomeLearning.module.css";

const learningFormats = [
  { icon: BookOpen, title: "Classroom learning in Chennai", text: "Practise with your cohort at our Thoraipakkam training campus." },
  { icon: Laptop, title: "Live online training across Tamil Nadu", text: "Join instructor-led classes remotely and work through the same course topics." },
  { icon: CalendarDays, title: "Weekday and weekend batches", text: "Ask admissions about current schedules and available seats." },
];

export default function HomeCommunitySections() {
  const { placements, reviews, courses, cms } = usePlatformData();
  const { openLeadModal } = useLeadModal();
  const stories = placements.slice(0,3);
  const selection=cms?.find(i=>i.kind==='home')?.values?.testimonials;
  const feedback = (selection ? selection.split('\n').flatMap(id=>reviews.filter(r=>r.id===id.trim())) : reviews).slice(0,3);
  return <>
    {stories.length > 0 && <section className="relative overflow-hidden border-y border-[#16356c] bg-[#071938] py-12 text-white sm:py-16"><div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" /><div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><span className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-300"><GraduationCap size={14} className="text-amber-400" />Career stories</span><h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">From learning a skill to making a move.</h2><p className="mt-3 text-sm text-slate-300">Explore the career journeys shared by our placement team.</p></div><Link href="/placements" className="inline-flex items-center gap-2 text-xs font-bold text-amber-300">View all placement stories <ArrowRight size={15} /></Link></div>
      <div className="grid gap-5 md:grid-cols-3">{stories.map(story => <article key={story.id} className="flex flex-col rounded-3xl border border-[#16356c] bg-[#0b224d] p-6" data-card-3d="growth" data-card-density="regular"><div className="mb-5 flex items-start justify-between gap-3"><div className="min-w-0"><div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/20 text-lg font-extrabold text-blue-200">{story.studentName.charAt(0)}</div><h3 className="font-extrabold">{story.studentName}</h3><p className="mt-1 text-xs text-blue-200">{story.role}</p></div><span className="rounded-xl bg-white p-2"><CompanyLogo name={story.companyName} size="sm" /></span></div><span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300"><TrendingUp size={14} />{story.packageCtc}</span><p className="line-clamp-4 text-xs leading-6 text-slate-300">“{decodeHtml(story.quote || 'Explore this career journey and the program behind it.')}”</p><p className="mt-auto border-t border-[#16356c] pt-4 text-[11px] text-blue-200">{decodeHtml(courses.find(course => course.id === story.courseId)?.title || 'Career transition story')}</p></article>)}</div>
    </div></section>}

    {feedback.length > 0 && <section className="bg-white py-12 sm:py-16"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><span className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700"><MessageSquareQuote size={14} />Student voices</span><h2 className="text-2xl font-extrabold tracking-tight text-[#071938] sm:text-3xl">A closer look at the learning experience.</h2></div><Link href="/reviews" className="inline-flex items-center gap-2 text-xs font-bold text-blue-600">Read all student reviews <ArrowRight size={15} /></Link></div><div className="grid gap-5 md:grid-cols-3">{feedback.map(review => <article key={review.id} className="rounded-3xl border border-slate-200 bg-[#F8FAFD] p-6" data-card-3d="review" data-card-density="regular"><div className="mb-4 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-100 text-lg font-extrabold text-blue-700">{review.photo ? <img src={review.photo} alt="" loading="lazy" className="h-full w-full rounded-xl object-cover"/> : review.studentName.charAt(0)}</span><div><h3 className="text-sm font-extrabold text-[#071938]">{review.studentName}</h3><div aria-label={`${review.rating} out of 5 stars`} className="mt-1 flex gap-0.5">{Array.from({length:5},(_,i)=><Star key={i} size={12} aria-hidden="true" className={i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />)}</div></div></div><h4 className="mb-2 text-sm font-bold text-[#071938]">{decodeHtml(review.title)}</h4><p className="line-clamp-4 text-xs leading-6 text-slate-600">{decodeHtml(review.body)}</p><Link href="/reviews" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-600">Read full review <ArrowRight size={13} /></Link></article>)}</div></div></section>}

    <section id="learning-formats" aria-labelledby="learning-formats-heading" className={`premiere-container ${styles.learning}`}>
      <div className={styles.feature}>
        <div className={styles.featureCopy}>
          <h2 id="learning-formats-heading">Choose the format that fits your life.</h2>
          <button type="button" onClick={() => openLeadModal()} className="premiere-primary">
            Ask about the next batch <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.featurePhoto}>
          <Image src="/images/card-photos/study-space.jpg" fill sizes="(min-width: 1280px) 650px, (min-width: 768px) 54vw, 100vw" alt="" />
        </div>
      </div>
      <ul className={styles.formats}>
        {learningFormats.map(({ icon: Icon, title, text }) => (
          <li key={title} className={styles.format}>
            <span className={styles.icon}><Icon size={23} aria-hidden="true" /></span>
            <div><h3>{title}</h3><p>{text}</p></div>
          </li>
        ))}
      </ul>
      <div className={styles.resources}>
        <div className={styles.resourceCopy}>
          <span className={styles.icon}><LibraryBig size={24} aria-hidden="true"/></span>
          <div><h3>Free learning resources</h3><p>Download Word résumé formats, try SQL exercises and practise interview questions.</p></div>
        </div>
        <Link href="/resources" className={styles.resourceLink}>Open the resource library <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </section>
  </>;
}
