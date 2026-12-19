"use client";

import { useActionState } from "react";
import { saveLeadPreferences, testLeadEmail, retryLeadEmail } from "@/actions/lead-preferences";
import type { LeadEmailSettings } from "@/lib/lead-email-settings";
import ActionFeedback from "./ActionFeedback";

export function EmailPreferences({ settings }: {settings:LeadEmailSettings}) {
  const [message, action, saving] = useActionState(saveLeadPreferences,"");
  return <form action={action} className="space-y-4 rounded-xl border bg-white p-5">
    <h2 className="text-xl font-bold">Delivery preferences</h2>
    <label className="block">Recipients
      <textarea name="recipients" rows={3} aria-describedby="recipient-help" defaultValue={settings.recipients.join("\n")} className="mt-1 block w-full rounded border p-2" />
    </label>
    <p id="recipient-help" className="text-sm">Up to 10 addresses, separated by commas or new lines.</p>
    <label className="block"><input name="instant" type="checkbox" defaultChecked={settings.instant}/> Send instant alerts for new leads</label>
    <label className="block"><input name="digest" type="checkbox" defaultChecked={settings.digest}/> Send a daily digest for the previous day</label>
    <label className="block">Delivery time (Asia/Kolkata) <input name="time" type="time" defaultValue={settings.time} required className="rounded border p-2" /></label>
    <fieldset className="space-y-2"><legend className="font-semibold">Include in digest attachments</legend>
      {([["includeNames","Enquirer name"],["includeCourses","Requested course"],["includeSources","Lead source or campaign"]] as const).map(([key,label])=>
        <label key={key} className="block"><input type="checkbox" name={key} defaultChecked={settings[key]}/> {label}</label>)}
    </fieldset>
    <button disabled={saving} className="admin-action rounded-lg px-4 py-2">{saving ? "Saving…" : "Save email preferences"}</button>
    <ActionFeedback message={message} pending={saving} error={message !== "Email preferences saved."} />
  </form>;
}

export function EmailTest({ configured }: {configured:boolean}) {
  const [message, action, sending] = useActionState(testLeadEmail,"");
  return <form action={action} className="space-y-3 rounded-xl border bg-white p-5">
    <h2 className="text-xl font-bold">Test email</h2>
    <p className="text-sm">{configured ? "The test contains sample text only." : "A Resend API key and verified sender are required."}</p>
    <label className="block">Test recipient <input name="recipient" type="email" required disabled={!configured} className="rounded border p-2"/></label>
    <button disabled={!configured || sending} className="admin-action rounded px-3 py-2 disabled:opacity-50">{sending?"Sending…":"Send test email"}</button>
    <p role="status">{message}</p>
  </form>;
}

export function EmailRetry({id}: {id:string}) {
  const [message, action, busy] = useActionState(retryLeadEmail,"");
  return <form action={action}><input type="hidden" name="id" value={id}/>
    <button disabled={busy} className="rounded border px-2 py-1">{busy?"Retrying…":"Retry"}</button>
    <p role="status">{message}</p></form>;
}
