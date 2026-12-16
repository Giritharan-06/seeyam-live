import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import DigestSettings from "@/components/admin/DigestSettings";

export default async function EmailAutomationPage() {
  if ((await getSession())?.role !== "ADMIN") redirect("/admin");
  return (
    <main className="mx-auto max-w-4xl space-y-5 p-6">
      <h1 className="text-3xl font-bold">Email Automation</h1>
      <DigestSettings />
    </main>
  );
}
