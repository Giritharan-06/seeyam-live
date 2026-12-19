"use client";

import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";

export default function ActionFeedback({ message, pending = false, error }: {
  message?: string;
  pending?: boolean;
  error?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(Boolean(message) && !pending);
    if (!message || pending || error) return;
    const timeout = window.setTimeout(() => setVisible(false), 6000);
    return () => window.clearTimeout(timeout);
  }, [message, pending, error]);

  if (!visible || !message || pending) return null;

  return (
    <div className="portal-feedback" data-error={error}>
      {error === true && <CircleAlert size={19} className="shrink-0 text-rose-700" aria-hidden="true" />}
      {error === false && <CircleCheck size={19} className="shrink-0 text-teal-700" aria-hidden="true" />}
      <p role={error ? "alert" : "status"}>{message}</p>
      <button type="button" aria-label="Dismiss message" onClick={() => setVisible(false)}>
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
