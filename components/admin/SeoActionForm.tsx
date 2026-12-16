"use client";

import { useActionState, type ReactNode } from "react";

export default function SeoActionForm({action,children,label}:{
  action:(previous:string,form:FormData)=>Promise<string>;children:ReactNode;label:string;
}) {
  const [message,submit,pending]=useActionState(action,"");
  return <form className="space-y-3 rounded-lg border bg-white p-4" action={submit}>
    {children}
    <button className="rounded bg-orange-800 px-3 py-2 font-semibold text-white disabled:opacity-50" disabled={pending}>
      {pending ? "Working…" : label}
    </button>
    <p role="status" aria-live="polite">{message}</p>
  </form>;
}
