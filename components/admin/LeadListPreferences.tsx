"use client";

import { useEffect, useState } from "react";

export const leadListDefaults = { pageSize: 10, sort: "newest" as const };
const key = "seeyam-client-lead-list";
const pageSizes = [10, 25, 50];
type Preference = { pageSize: number; sort: "newest" | "oldest" };

export function readLeadListPreferences(): Preference {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    if (pageSizes.includes(value?.pageSize) && ["newest", "oldest"].includes(value?.sort)) return value;
  } catch { /* The browser may block storage. */ }
  return leadListDefaults;
}

export default function LeadListPreferences() {
  const [preferences, setPreferences] = useState<Preference>(leadListDefaults);
  const [message, setMessage] = useState("");
  useEffect(() => setPreferences(readLeadListPreferences()), []);

  return <form className="space-y-4 rounded-xl border border-orange-200 bg-white p-5" onSubmit={event => {
    event.preventDefault();
    try {
      localStorage.setItem(key, JSON.stringify(preferences));
      setMessage("Saved. Leads will open with these defaults in this browser.");
    } catch { setMessage("This browser did not allow the preferences to be saved."); }
  }}>
    <h2 className="text-xl font-bold">Lead list defaults</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block text-sm font-semibold">Rows per page
        <select className="mt-2 block w-full rounded-lg border border-stone-400 bg-white p-2.5" value={preferences.pageSize} onChange={event => {
          setPreferences({...preferences, pageSize:Number(event.target.value)}); setMessage("");
        }}>{pageSizes.map(size => <option key={size} value={size}>{size}</option>)}</select>
      </label>
      <label className="block text-sm font-semibold">Sort by
        <select className="mt-2 block w-full rounded-lg border border-stone-400 bg-white p-2.5" value={preferences.sort} onChange={event => {
          setPreferences({...preferences, sort:event.target.value === "oldest" ? "oldest" : "newest"}); setMessage("");
        }}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
      </label>
    </div>
    <button className="rounded-lg bg-orange-800 px-4 py-2.5 font-semibold text-white shadow-sm hover:bg-orange-950">Save defaults</button>
    {message && <p role="status" className="text-sm text-stone-700">{message}</p>}
  </form>;
}
