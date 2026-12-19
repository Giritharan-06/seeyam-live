import { cmsAdmin } from "@/lib/cms/store";
import { saveMarketingSettings } from "@/actions/marketing";
import { readMarketingSettings } from "@/lib/marketing-store";
import { pixelEvents } from "@/lib/marketing-settings";
import SeoActionForm from "@/components/admin/SeoActionForm";

const eventDetails = {
  PageView: ["Page views", "A visitor views a page."],
  ViewContent: ["Course views", "A visitor opens a course page."],
  Contact: ["Contact clicks", "A visitor clicks a phone or WhatsApp link."],
  Lead: ["Enquiry submissions", "A new enquiry is successfully saved."],
} as const;

export default async function Page(){
  await cmsAdmin();
  const settings=await readMarketingSettings();
  return <main className="mx-auto max-w-4xl space-y-6 p-6"><h1 className="text-3xl font-bold">Marketing Tracking</h1>
    <SeoActionForm action={saveMarketingSettings} label="Save tracking settings">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Meta Pixel</h2>
          <p className="mt-1 text-sm text-slate-600">The Pixel loads after a visitor grants marketing consent.</p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
          {settings.pixelEnabled ? "Saved status: Enabled" : "Saved status: Off"}
        </span>
      </div>
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">Pixel ID
          <input className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2" inputMode="numeric" name="pixelId" maxLength={24} defaultValue={settings.pixelId} />
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input name="pixelEnabled" type="checkbox" className="size-4 accent-indigo-700" defaultChecked={settings.pixelEnabled} /> Enable Meta Pixel
        </label>
      </div>
      <fieldset>
        <legend className="mb-3 font-semibold text-slate-900">Events to track</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {pixelEvents.map(event => <label key={event} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:border-indigo-300">
            <input name="pixelEvent" value={event} type="checkbox" className="mt-0.5 size-4 shrink-0 accent-indigo-700" defaultChecked={settings.pixelEvents.includes(event)} />
            <span><strong className="block text-sm text-slate-900">{eventDetails[event][0]}</strong><span className="mt-1 block text-xs text-slate-600">{eventDetails[event][1]}</span></span>
          </label>)}
        </div>
      </fieldset>
    </SeoActionForm>
  </main>;
}
