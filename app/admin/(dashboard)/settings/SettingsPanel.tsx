"use client";

import ActionFeedback from '@/components/admin/ActionFeedback';
import { useEffect, useState, type FormEvent } from "react";
import { Download, Video } from "lucide-react";
import { NotificationPreferences } from "@/components/admin/AdminTopbar";
import AdminHeader from "@/components/admin/AdminHeader";
import { exportLeadsCsv } from "@/actions/leads";
import { getHeroMedia, updateHeroMedia } from "@/actions/media";
import { INITIAL_HERO_MEDIA } from "@/lib/mock-data";


export default function PlatformSettingsPage({digest, overview, cmsAboutVideo}:{digest?:React.ReactNode; overview?:React.ReactNode; cmsAboutVideo?:boolean}) {
  const [media, setMedia] = useState(INITIAL_HERO_MEDIA);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (cmsAboutVideo !== undefined) return;
    getHeroMedia().then(value => { setMedia(value); setReady(true); })
      .catch(() => setMessage("Could not load the hero media settings."));
  }, [cmsAboutVideo]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await updateHeroMedia(media);
      setMessage(result.message);
    } catch {
      setMessage("Could not save hero media.");
    } finally { setBusy(false); }
  }

  async function download(format: "csv" | "json") {
    setBusy(true);
    try {
      const content = format === "csv" ? await exportLeadsCsv({}) : JSON.stringify(await getHeroMedia(), null, 2);
      const url = URL.createObjectURL(new Blob([content], { type: format === "csv" ? "text/csv;charset=utf-8" : "application/json" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = format === "csv" ? "seeyam-enquiries.csv" : "seeyam-hero-settings.json";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("Export prepared.");
    } catch {
      setMessage("Could not export this data.");
    } finally { setBusy(false); }
  }


  return <>
    <AdminHeader />
    <main className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-8">
      <header className="admin-page-heading"><h1 className="text-3xl font-extrabold text-[#071938]">{process.env.SEEYAM_PORTAL === "marketing" ? "System Settings" : "Settings"}</h1></header>
      {overview}
      {digest}
      {process.env.SEEYAM_PORTAL !== "marketing" && <NotificationPreferences />}
      <ActionFeedback message={message} pending={busy} />
      {cmsAboutVideo !== undefined ? <section className="space-y-2 rounded-xl border bg-white p-5">
        <h2 className="text-xl font-bold">About video</h2>
        <p className="text-sm text-stone-700">{cmsAboutVideo ? "Visible on the About page." : "Hidden on the About page."} Edit the video or its visibility in the About CMS document and publish your changes.</p>
      </section> : <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={save} className="space-y-4 rounded-xl border bg-white p-5">
          <h2 className="flex items-center gap-2 text-xl font-bold"><Video size={20}/>About video</h2>
          {(["youtubeUrl","title","subtitle","badge"] as const).map((key,index) =>
            <label key={key} className="block text-sm font-semibold">{["YouTube URL","Title","Subtitle","Badge"][index]}
              <input className="mt-1 w-full rounded-lg border p-2" disabled={!ready || busy} value={media[key]} onChange={event => setMedia({...media,[key]:event.target.value})}/>
            </label>)}
          <button disabled={!ready || busy} className="rounded-lg bg-blue-700 px-4 py-2 text-white disabled:opacity-50">Save video settings</button>
        </form>
        <section className="space-y-4 rounded-xl border bg-white p-5">
          <h2 className="text-xl font-bold">About page visibility</h2>
          <label className="inline-flex cursor-pointer items-center gap-3"><input className="peer sr-only" type="checkbox" role="switch" disabled={!ready || busy} checked={!!media.showOnAbout} onChange={async e=>{const showOnAbout=e.target.checked;setBusy(true);try{const r=await updateHeroMedia({showOnAbout});if(r.success)setMedia({...media,showOnAbout});setMessage(r.message)}catch{setMessage("Could not save video visibility.")}finally{setBusy(false)}}}/><span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-stone-500 transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-orange-700 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-800 peer-focus-visible:ring-offset-2"/><span>Show video on About page<span aria-hidden="true"> · {media.showOnAbout ? "On" : "Off"}</span></span></label>
        </section>
      </div>}
      {process.env.SEEYAM_PORTAL !== "marketing" && <section className="space-y-3 rounded-xl border bg-white p-5"><h2 className="flex items-center gap-2 text-xl font-bold"><Download size={20}/>Exports</h2>
        <div className="flex flex-wrap gap-3"><button disabled={busy} onClick={() => download("csv")} className="rounded-lg border px-4 py-2">Download enquiries CSV</button></div>
      </section>}
    </main>
  </>;
}
