import { NotificationPreferences } from "@/components/admin/AdminTopbar";
import LeadListPreferences from "@/components/admin/LeadListPreferences";

export default function ClientSettings() {
  return <main className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
    <h1 className="text-3xl font-bold">Client Settings</h1>
    <LeadListPreferences />
    <NotificationPreferences />
  </main>;
}
