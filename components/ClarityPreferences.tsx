"use client";

import { useEffect, useState } from "react";

const preferenceKey = "seeyam-clarity-consent-v1";
const preferencesEvent = "seeyam:clarity-preferences";
const scriptId = "seeyam-microsoft-clarity";
type ClarityCommand = ((...args: unknown[]) => void) & { q?: unknown[][] };
type ClarityWindow = Window & { clarity?: ClarityCommand };

function applyConsent(allowed: boolean) {
  if (["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) return;
  const browser = window as ClarityWindow;
  const existingScript = document.getElementById(scriptId);
  if (!allowed && !existingScript) return;

  const clarity: ClarityCommand = browser.clarity ?? ((...args) => {
    (clarity.q ??= []).push(args);
  });
  browser.clarity = clarity;
  clarity("consentv2", { ad_Storage: "denied", analytics_Storage: allowed ? "granted" : "denied" });
  if (!allowed || existingScript) return;

  const script = document.createElement("script");
  script.id = scriptId;
  script.async = true;
  script.src = "https://www.clarity.ms/tag/ztl8igs1q9";
  document.head.appendChild(script);
}

export function ClarityPreferencesButton() {
  return (
    <button type="button" className="min-h-11 rounded-lg px-3 font-semibold text-[#923607] underline underline-offset-4"
      onClick={() => window.dispatchEvent(new Event(preferencesEvent))}>
      Microsoft Clarity preferences
    </button>
  );
}

export default function ClarityPreferences() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(preferenceKey); } catch { /* Use session-only preferences. */ }
    if (saved === "granted") applyConsent(true);
    else if (saved !== "denied") setVisible(true);

    const open = () => setVisible(true);
    window.addEventListener(preferencesEvent, open);
    return () => window.removeEventListener(preferencesEvent, open);
  }, []);

  function save(allowed: boolean) {
    const wasLoaded = Boolean(document.getElementById(scriptId));
    applyConsent(allowed);
    setVisible(false);
    try {
      localStorage.setItem(preferenceKey, allowed ? "granted" : "denied");
      if (!allowed && wasLoaded) window.location.reload();
    } catch { /* Respect the current choice for the rest of this visit. */ }
  }

  if (!visible) return null;
  return (
    <section aria-label="Microsoft Clarity preferences" className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-xl space-y-3 rounded-2xl border border-orange-200 bg-white p-4 text-sm text-stone-900 shadow-xl">
      <h2 className="text-base font-bold">Help us improve the website</h2>
      <p>Choose whether to share site usage and session recordings with Microsoft Clarity. You can change this on the Contact page.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="min-h-11 rounded-lg border border-stone-400 px-3 font-semibold" onClick={() => save(false)}>Decline Clarity</button>
        <button type="button" className="min-h-11 rounded-lg bg-[#983a08] px-3 font-semibold text-white" onClick={() => save(true)}>Allow Clarity</button>
      </div>
    </section>
  );
}