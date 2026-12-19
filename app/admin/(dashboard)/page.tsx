"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users2,
  CalendarCheck,
  TrendingUp,
  UserPlus,
  ArrowRight,
  CircleDot,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  BookOpen,
  Globe2,
  Layers,
  BarChart3,
  Award,
  Target,
  FileSpreadsheet,
  Settings,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { useCatalogOptions } from "@/components/admin/CatalogOptions";
import LeadActivity from "@/components/admin/LeadActivity";
import { getDashboardStats, getLeads, createWalkInLead } from "@/actions/leads";
import { LeadData } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { courses, branches } = useCatalogOptions();
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getDashboardStats>> | null>(null);

  const [recentLeads, setRecentLeads] = useState<LeadData[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isWalkInOpen, setIsWalkInOpen] = useState(false);

  // Walk-in form state
  const [walkInForm, setWalkInForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    branchId: branches[0]?.id || "",
    courseId: courses[0]?.id || "",
    initialNote: "",
  });
  const [walkInSubmitting, setWalkInSubmitting] = useState(false);
  const [walkInMessage, setWalkInMessage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [st, ld] = await Promise.all([
        getDashboardStats(),
        getLeads({ page: 1, pageSize: 6 }),
      ]);
      setStats(st);
      setRecentLeads(ld.leads);
    } catch (e) {
      setLoadError(true);
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWalkInSubmitting(true);
    setWalkInMessage(null);

    const res = await createWalkInLead({
      fullName: walkInForm.fullName,
      email: walkInForm.email,
      phone: walkInForm.phone,
      branchId: walkInForm.branchId,
      courseId: walkInForm.courseId,
      initialNote: walkInForm.initialNote,
      status: "COUNSELING",
      source: "Walk-in Desk Entry",
    });

    setWalkInSubmitting(false);
    if (res.success) {
      setWalkInMessage("Walk-in lead saved successfully!");
      setWalkInForm({
        fullName: "",
        email: "",
        phone: "",
        branchId: branches[0]?.id || "",
        courseId: courses[0]?.id || "",
        initialNote: "",
      });
      loadData();
      setTimeout(() => {
        setIsWalkInOpen(false);
        setWalkInMessage(null);
      }, 1200);
    } else {
      setWalkInMessage(res.message);
    }
  };

  const getStatusBadge = (status: LeadData["status"]) => {
    switch (status) {
      case "NEW":
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">NEW</span>;
      case "CONTACTED":
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">CONTACTED</span>;
      case "COUNSELING":
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700">COUNSELING</span>;
      case "ENROLLED":
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">ENROLLED</span>;
      case "DROPPED":
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">DROPPED</span>;
    }
  };

  return (
    <div className="flex-1 flex flex-col">

      <main className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Welcome Top Banner */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 admin-feature bg-white text-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden" data-card-3d="settings" data-card-density="compact">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="space-y-1.5 z-10">
            <div className="flex items-center gap-2 text-xs text-orange-800 font-bold uppercase tracking-wider">
              <CircleDot className="w-4 h-4" />
              <span>SEEYAM</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Website & Leads Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 max-w-2xl">
              Track enquiries and follow-ups, and manage your website’s search visibility.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 z-10 shrink-0">
            <button
              onClick={() => setIsWalkInOpen(true)}
              className="admin-action flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
            >
              <UserPlus className="w-4 h-4" />
              <span>Record Walk-in</span>
            </button>

            <Link
              href="/admin/leads"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs transition-all flex items-center gap-1.5"
            >
              <span>Leads</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {loadError && <p role="alert" className="rounded-xl border border-orange-200 bg-white p-4">Lead data could not be loaded. <button type="button" className="font-bold underline" onClick={() => void loadData()}>Retry</button></p>}
        <section aria-label="Admissions overview" className="client-metrics grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Total Leads */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between hover:border-emerald-500/40 transition-colors" data-card-3d="settings" data-card-density="compact">
            <div>
              <div className="text-xs font-semibold text-slate-500">Total Leads</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {stats?.totalLeads ?? "—"}
              </div>
              <div className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
                {stats && <span>{stats.newToday} new today</span>}
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users2 className="w-6 h-6" />
            </div>
          </div>

          {/* Enrolled Students */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between hover:border-emerald-500/40 transition-colors" data-card-3d="settings" data-card-density="compact">
            <div>
              <div className="text-xs font-semibold text-slate-500">Total Enrolled</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {stats?.totalEnrolled ?? "—"}
              </div>
              <div className="text-[11px] text-slate-500 font-medium mt-1">
                In pipeline: {stats?.inPipeline ?? "—"}
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>

          {/* Conversion Rate */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between hover:border-emerald-500/40 transition-colors" data-card-3d="settings" data-card-density="compact">
            <div>
              <div className="text-xs font-semibold text-slate-500">Conversion Rate</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {stats?.conversionRate ?? "—"}
              </div>
              <div className="text-[11px] text-emerald-600 font-medium mt-1">
                Share of leads marked enrolled
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

        </section>
        {stats && <LeadActivity stats={stats} courses={courses} />}
        <nav aria-label="Follow-up shortcuts" className="flex flex-wrap gap-4 text-sm"><Link className="admin-outline-action" href="/admin/leads/follow-ups">Scheduled follow-ups <ArrowRight size={15} aria-hidden="true" /></Link></nav>

        {/* Main Content Grid: Recent enquiries */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Recent Inquiries Feed */}
          <div className="lg:col-span-12 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between" data-card-3d="settings" data-card-density="regular">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Recent Web & Walk-in Inquiries</h3>
                  <p className="text-xs text-slate-500">Latest enquiries and follow-up status</p>
                </div>
                <Link
                  href="/admin/leads"
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                >
                  <span>View All Leads</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {loading ? (
                <p className="py-8 text-center text-sm text-slate-600">Loading enquiries…</p>
              ) : loadError ? null : recentLeads.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No inquiries recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentLeads.map((lead) => {
                    const course = courses.find((c) => c.id === lead.courseId);
                    const branch = branches.find((b) => b.id === lead.branchId);

                    return (
                      <div key={lead.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900 truncate">
                              {lead.fullName}
                            </span>
                            {getStatusBadge(lead.status)}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                            {course?.title || lead.courseId} • <span className="font-medium text-slate-700">{branch?.name}</span>
                          </div>
                          {lead.notes?.[0] && (
                            <div className="text-[10px] text-slate-400 italic truncate mt-0.5">
                              &ldquo;{lead.notes[0].text}&rdquo;
                            </div>
                          )}
                        </div>

                        <div className="text-right shrink-0">
                          <a
                            href={`tel:${lead.phone}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200 hover:bg-emerald-100"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{lead.phone}</span>
                          </a>
                          <div className="text-[10px] text-slate-400 mt-1">
                            {formatDate(lead.createdAt)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 mt-4">
              <Link
                href="/admin/leads"
                className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1 transition-colors border border-slate-200"
              >
                <span>Open Leads</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>
      </main>

      {/* Walk-In Lead Drawer / Modal */}
      {isWalkInOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setIsWalkInOpen(false)}
          />

          <div className="relative bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 z-10 animate-scale-in" data-card-3d="settings" data-card-density="regular">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Register Walk-in Lead</h3>
                <p className="text-xs text-slate-500">Record direct campus walk-in inquiry</p>
              </div>
              <button
                onClick={() => setIsWalkInOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {walkInMessage && (
              <div className="p-3 mb-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {walkInMessage}
              </div>
            )}

            <form onSubmit={handleWalkInSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Student Full Name *</label>
                <input
                  type="text"
                  required
                  value={walkInForm.fullName}
                  onChange={(e) => setWalkInForm({ ...walkInForm, fullName: e.target.value })}
                  placeholder="e.g. Sivasankaran M"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={walkInForm.email}
                    onChange={(e) => setWalkInForm({ ...walkInForm, email: e.target.value })}
                    placeholder="siva@gmail.com"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">10-Digit Mobile *</label>
                  <input
                    type="tel"
                    required
                    value={walkInForm.phone}
                    onChange={(e) => setWalkInForm({ ...walkInForm, phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Course *</label>
                  <select
                    value={walkInForm.courseId}
                    onChange={(e) => setWalkInForm({ ...walkInForm, courseId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 bg-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Campus Branch *</label>
                  <select
                    value={walkInForm.branchId}
                    onChange={(e) => setWalkInForm({ ...walkInForm, branchId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 bg-white"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Counselor Discussion Note</label>
                <textarea
                  rows={2}
                  value={walkInForm.initialNote}
                  onChange={(e) => setWalkInForm({ ...walkInForm, initialNote: e.target.value })}
                  placeholder="Add context about the enquiry and next steps..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <button
                type="submit"
                disabled={walkInSubmitting}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
              >
                {walkInSubmitting ? "Saving Lead..." : "Save Walk-in Lead"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
