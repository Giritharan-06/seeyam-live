import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#fff6ee] px-5 py-12 text-center text-[#241a14]">
      <div className="w-full max-w-xl rounded-[2rem] border border-[#efd7c7] bg-white px-6 py-12 shadow-[0_20px_60px_#52250014] sm:px-12">
        <p className="mb-3 text-sm font-bold text-[#9b390d]">Error 404</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-[#634b3e] sm:text-base">
          This page may have moved. Head back to SEEYAM or browse our available courses.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-[#a64110] px-5 py-3 text-sm font-bold text-white hover:bg-[#853109]">
            <Home size={16} aria-hidden="true" /> Back to home
          </Link>
          <Link href="/courses" className="inline-flex items-center gap-2 rounded-full border border-[#e8c5ae] px-5 py-3 text-sm font-bold text-[#753b20] hover:bg-[#fff6ee]">
            Explore courses <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </main>
  );
}
