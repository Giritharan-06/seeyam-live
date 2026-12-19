"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { publicWebsiteHref } from "@/lib/site-url";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch("/api/admin/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const res = await response.json();

      if (res.success) {
        setSuccess(res.message || "Authentication successful. Redirecting...");
        setTimeout(() => {
          router.push("/admin");
          router.refresh();
        }, 800);
      } else {
        setError(res.message || "Invalid email or password");
        setLoading(false);
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };


  const marketing = process.env.SEEYAM_PORTAL === "marketing";
  return (
    <div className={`admin-sign-in min-h-dvh lg:grid lg:grid-cols-2 ${marketing ? "marketing-sign-in" : "client-sign-in"}`}>
        <aside className={`${marketing ? "marketing-sign-in-art" : "client-sign-in-art"} hidden lg:flex`} aria-hidden="true">
          <div className={marketing ? "marketing-sign-in-art-copy" : "client-sign-in-art-copy"}>
            <h2>{marketing ? "Your marketing workspace" : "Your admissions workspace"}</h2>
            <p>{marketing ? "Manage leads, campaigns and website content in one place." : "Keep track of enquiries, follow-ups, and admissions."}</p>
          </div>
        </aside>
      <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center gap-8 px-7 py-10 sm:px-14">
        <header className="text-center">
          <Link href={publicWebsiteHref} className="inline-flex flex-col items-center gap-3">
            <BrandMark className="size-12" />
            <strong className="text-3xl tracking-wide">SEEYAM</strong>
          </Link>
          <h1 className="mt-3 text-xl font-bold">{marketing ? "Marketing sign in" : "Client Admin sign in"}</h1>
          <p className="mt-2 text-sm text-slate-600">Use your work account to open the dashboard.</p>
        </header>
        <div className="space-y-6">
          {/* Status Message Alerts */}
          {error && (
            <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
              <AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="font-medium">{error}</div>
            </div>
          )}

          {success && (
            <div role="status" className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="font-medium">{success}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <label htmlFor="staff-email">Work Email</label>
                <span id="staff-email-hint" className="text-[10px] text-slate-500">Authorized Personnel Only</span>
              </div>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="staff-email"
                  type="email"
                  autoComplete="username"
                  aria-describedby="staff-email-hint"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@seeyam.com"
                  className="w-full bg-white border border-orange-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-950 placeholder-slate-500 focus:outline-none focus:border-orange-600 focus:ring-1 focus:ring-orange-500/30 transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <label htmlFor="staff-password">Password</label>
                <span id="staff-password-hint" className="text-[10px] text-orange-800">Encrypted Session</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="staff-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  aria-describedby="staff-password-hint"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-white border border-orange-200 rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-slate-950 placeholder-slate-500 focus:outline-none focus:border-orange-600 focus:ring-1 focus:ring-orange-500/30 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-controls="staff-password"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-orange-200 bg-slate-950 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-slate-900 w-3.5 h-3.5"
                />
                <span className="text-xs text-slate-600">Keep me signed in for 30 days</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-300 hover:to-orange-500 text-slate-950 font-extrabold text-xs sm:text-sm tracking-wide shadow-lg shadow-orange-700/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between text-xs text-slate-500 px-2">
          <Link
            href={publicWebsiteHref}
            className="hover:text-orange-800 transition-colors flex items-center gap-1"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Return to Public Website</span>
          </Link>
          <span>© {new Date().getFullYear()} SEEYAM</span>
        </div>
      </main>
    </div>
  );
}
