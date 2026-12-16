import { cmsAdmin } from "@/lib/cms/store";
import { saveMarketingSettings } from "@/actions/marketing";
import { readMarketingSettings } from "@/lib/marketing-store";
import { pixelEvents } from "@/lib/marketing-settings";
import SeoActionForm from "@/components/admin/SeoActionForm";

export default async function Page(){
  await cmsAdmin();
  const settings=await readMarketingSettings();
  return <main className="mx-auto max-w-4xl space-y-6 p-6"><h1 className="text-3xl font-bold">Marketing Tracking</h1>
    <SeoActionForm action={saveMarketingSettings} label="Save tracking settings">
      <h2 className="text-xl font-bold">Meta Pixel</h2>
      <p className="text-sm">The Pixel loads after a visitor grants marketing consent. Lead fires after a new enquiry is saved.</p>
      <label className="block">Pixel ID <input className="rounded border p-2" inputMode="numeric" name="pixelId" maxLength={24} defaultValue={settings.pixelId}/></label>
      <label className="block"><input name="pixelEnabled" type="checkbox" defaultChecked={settings.pixelEnabled}/> Enable Meta Pixel</label>
      <fieldset className="space-y-2"><legend className="font-semibold">Events</legend>{pixelEvents.map(event=><label key={event} className="block"><input name="pixelEvent" value={event} type="checkbox" defaultChecked={settings.pixelEvents.includes(event)}/> {event}</label>)}</fieldset>
    </SeoActionForm>
  </main>;
}
