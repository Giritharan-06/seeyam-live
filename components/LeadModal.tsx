"use client";
import { attributedSource, leadAttribution } from "@/components/CampaignCapture";

import { trackLead } from "@/lib/tracking-client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CalendarCheck, CheckCircle, ChevronDown, Download, MapPin, X } from "lucide-react";
import { submitPublicLead } from "@/actions/leads";
import { contactDetails, whatsappHref } from "@/lib/contact";
import { publicLeadSchema, type PublicLeadInput } from "@/lib/validations/schema";
import { usePlatformData } from "./PlatformDataContext";
import styles from "./LeadModal.module.css";

interface LeadModalProps {
  onClose: () => void;
  initialCourseId?: string;
  initialBranchId?: string;
  initialReason?: PublicLeadInput["reason"];
  initialBrochureUrl?: string;
}

const inputStyle = styles.input;
const fields = [
  { id: "fullName", label: "Full name", type: "text", autoComplete: "name" },
  { id: "email", label: "Email address", type: "email", autoComplete: "email" },
  { id: "phone", label: "Mobile number", type: "tel", autoComplete: "tel-national" },
] as const;

export default function LeadModal({
  onClose, initialCourseId, initialBranchId, initialReason = "ENQUIRY", initialBrochureUrl,
}: LeadModalProps) {
  const { courses, branches, siteSettings, cms } = usePlatformData();
  const dialog = useRef<HTMLDialogElement>(null);
  const [serverError, setServerError] = useState("");
  const [serverSuccess, setServerSuccess] = useState("");
  const [downloadUrl, setDownloadUrl] = useState(initialBrochureUrl);
  const [locationStatus, setLocationStatus] = useState("");
  const [coordinates, setCoordinates] = useState<PublicLeadInput["coordinates"]>();
  const brochure = initialReason === "BROCHURE_DOWNLOAD";
  const demo = initialReason === "DEMO_VIDEO";
  const campus = branches.find(branch => branch.id === initialBranchId) ?? branches[0];
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(publicLeadSchema),
    defaultValues: {
      fullName: "", email: "", phone: "", courseId: initialCourseId || "", branchId: campus?.id || "",
      source: brochure ? "Brochure Download Modal" : demo ? "Book a Free Demo" : "Global Lead Modal",
      reason: initialReason, learningFormat: "", batchTiming: "",
    },
  });

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    const previousOverflow = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      modal.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  async function onSubmit(data: PublicLeadInput) {
    setServerError("");
    try {
      const result = await submitPublicLead({...data,coordinates,...leadAttribution(),source:attributedSource(data.source || "Website")});
      if (!result.success) {
        setServerError(result.message);
        return;
      }
      trackLead(result.data?.receipt,initialReason);
      setServerSuccess(result.message);
      if (result.data?.brochureUrl) setDownloadUrl(result.data.brochureUrl);
    } catch {
      setServerError("Your request could not be submitted. Please try again or contact us on WhatsApp.");
    }
  }

  const home = cms?.find(item=>item.kind==="home")?.values;
  const title = brochure ? "Download the course syllabus" : demo ? home?.demoTitle || "Book a free demo" : "Talk to a course advisor";
  const showDemoPhoto = demo && !serverSuccess;
  return (
    <dialog
      ref={dialog}
      aria-labelledby="lead-modal-title"
      aria-describedby="lead-modal-description"
      onCancel={event => { event.preventDefault(); if (!isSubmitting) onClose(); }}
      className={`public-enquiry-prompt ${styles.dialog} ${showDemoPhoto ? styles.demo : ""}`}
    >
      <div className={showDemoPhoto ? styles.demoLayout : undefined}>
      {showDemoPhoto && (
        <div className={styles.demoPhoto}>
          <span>SEEYAM</span>
          <p>Build skills for<br />your <strong>IT career.</strong></p>
          <blockquote className={styles.demoQuote}>“Learn by doing. Build with confidence.”</blockquote>
        </div>
      )}
      <div className={styles.panel}>
      <header className={styles.header}>
        <span className={styles.badge}><CalendarCheck size={22} aria-hidden="true" /></span>
        <h2 id="lead-modal-title">{title}</h2>
        <p id="lead-modal-description">
          {brochure ? "Enter your details to access the modules and projects." : (demo && home?.demoIntro) || "Tell us what you’d like to learn so our team can suggest a session that fits."}
        </p>
        <button type="button" autoFocus aria-label="Close enquiry form" disabled={isSubmitting} onClick={onClose} className={styles.close}>
          <X size={19} aria-hidden="true" />
        </button>
      </header>
      <div className={styles.content}>
        {serverSuccess ? (
          <div className="space-y-4" role="status">
            <CheckCircle size={28} className="text-[#a63d00]" aria-hidden="true" />
            <p className="font-semibold">{serverSuccess}</p>
            {brochure && <a href={downloadUrl || "/resources/brochures/seeyam-syllabus.pdf"} download className="premiere-primary">
              <Download size={17} aria-hidden="true" /> Download syllabus
            </a>}
            <button type="button" onClick={onClose} className="block rounded-lg border border-neutral-300 px-4 py-2 font-semibold hover:bg-neutral-100">Done</button>
          </div>
        ) : (
          <form data-clarity-mask="true" noValidate onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            {serverError && <p role="alert" className={`${styles.full} rounded-lg border border-[#f4c5a9] bg-[#fff3eb] p-3 text-sm text-[#8d3200]`}>{serverError}</p>}
            {fields.map(field => (
              <div key={field.id} className={field.id === "fullName" ? styles.full : undefined}>
                <label htmlFor={field.id} className="mb-1 block text-sm font-semibold">{field.label} <span className="text-[#a63d00]">*</span></label>
                <input id={field.id} type={field.type} autoComplete={field.autoComplete} required {...register(field.id)}
                  aria-invalid={Boolean(errors[field.id])}
                  aria-describedby={errors[field.id] ? field.id + "-error" : undefined} className={inputStyle} />
                {errors[field.id] && <p id={field.id + "-error"} className="mt-1 text-sm text-[#8d3200]">{errors[field.id]?.message}</p>}
              </div>
            ))}
            <div className={styles.full}>
              <label htmlFor="lead-course" className="mb-1 block text-sm font-semibold">Course of interest <span className="text-[#a63d00]">*</span></label>
              <select id="lead-course" required {...register("courseId")} aria-invalid={Boolean(errors.courseId)} aria-describedby={errors.courseId ? "lead-course-error" : undefined} className={inputStyle}>
                <option value="">Choose a course</option>
                {courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
              </select>
              {errors.courseId && <p id="lead-course-error" className="mt-1 text-sm text-[#8d3200]">{errors.courseId.message}</p>}
            </div>
            {branches.length > 1 ? (
              <div className={styles.full}>
                <label htmlFor="lead-campus" className="mb-1 block text-sm font-semibold">Preferred campus <span className="text-[#a63d00]">*</span></label>
                <select id="lead-campus" {...register("branchId")} required className={inputStyle}>
                  {branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name} ({branch.city})</option>)}
                </select>
              </div>
            ) : <input type="hidden" {...register("branchId")} />}
            {!brochure && <>
              <div>
                <label htmlFor="learning-format" className="mb-1 block text-sm font-semibold">Learning format <span className="font-normal text-neutral-600">(optional)</span></label>
                <select id="learning-format" {...register("learningFormat")} className={inputStyle}>
                  <option value="">Select format</option><option>Classroom</option><option>Live online</option><option>Either</option>
                </select>
              </div>
              <div>
                <label htmlFor="batch-timing" className="mb-1 block text-sm font-semibold">Batch timing <span className="font-normal text-neutral-600">(optional)</span></label>
                <select id="batch-timing" {...register("batchTiming")} className={inputStyle}>
                  <option value="">Select timing</option><option>Weekdays</option><option>Weekends</option><option>Flexible</option>
                </select>
              </div>
            </>}
            {demo && <details className={`${styles.full} ${styles.location}`}>
              <summary><MapPin size={17} aria-hidden="true" /><span>Location <span className="font-normal">(optional)</span></span><ChevronDown size={17} aria-hidden="true" /></summary>
              <fieldset className="space-y-3 px-3 pb-3">
              <legend className="sr-only">Location (optional)</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                <input aria-label="City" placeholder="City" maxLength={100} {...register("city")} className={inputStyle}/>
                <input aria-label="District" placeholder="District" maxLength={100} {...register("district")} className={inputStyle}/>
                <input aria-label="State" placeholder="State" maxLength={100} {...register("state")} className={inputStyle}/>
              </div>
              <button type="button" className={styles.detect} onClick={() => {
                if (coordinates) { setCoordinates(undefined); setLocationStatus("Location removed."); return; }
                if (!navigator.geolocation) { setLocationStatus("Location detection is unavailable."); return; }
                setLocationStatus("Waiting for browser permission…");
                navigator.geolocation.getCurrentPosition(({coords})=>{
                  setCoordinates({latitude:coords.latitude,longitude:coords.longitude});
                  setLocationStatus("Location will be shared with SEEYAM when you submit.");
                },()=>setLocationStatus("Location unavailable. You can enter it manually."),{timeout:10000});
              }}>{coordinates ? "Remove detected location" : "Detect and share my location"}</button>
              <p role="status" className="text-xs">{locationStatus}</p>
              </fieldset>
            </details>}
            <div className={`${styles.full} space-y-2`}>
              {!campus && <p className="text-sm text-[#8d3200]">Online requests are temporarily unavailable.</p>}
              <button type="submit" disabled={isSubmitting || !campus} className={styles.submit}>
                {isSubmitting ? "Submitting…" : brochure ? "Get the syllabus" : demo ? home?.demoSubmit || "Request my free demo" : "Send my enquiry"}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <p className="text-center text-xs text-neutral-600">
                SEEYAM uses these details to respond to your request. You can choose whether to share your location. <a className="font-semibold text-[#8d3200] underline" href={whatsappHref(contactDetails(siteSettings).whatsapp, "Hi SEEYAM, I’m interested in your courses.")} target="_blank" rel="noopener noreferrer">Contact us on WhatsApp</a>
              </p>
            </div>
          </form>
        )}
      </div>
      </div>
      </div>
    </dialog>
  );
}
