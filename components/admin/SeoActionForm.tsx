"use client";

import { useActionState, type ReactNode } from "react";
import ActionFeedback from "./ActionFeedback";

export default function SeoActionForm({action,children,label}:{
  action:(previous:string,form:FormData)=>Promise<string>;children:ReactNode;label:string;
}) {
  const [message,submit,pending]=useActionState(action,"");
  return <form className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6" action={submit}>
    {children}
    <button className="admin-action" disabled={pending}>
      {pending ? "Working…" : label}
    </button>
    <ActionFeedback message={message} pending={pending} />
  </form>;
}
