import { prisma } from "@/lib/db";
import { getSession, hasSecureAdminConfiguration } from "@/lib/auth";
import { emailSettings, emailSettingsKey } from "@/lib/lead-email-settings";
import { mailConfigured } from "@/lib/lead-email";
import { EmailPreferences, EmailRetry, EmailTest } from "./EmailAutomationForms";

export default async function DigestSettings() {
  if (!hasSecureAdminConfiguration || (await getSession())?.role !== "ADMIN") return null;
  const [setting,logs] = await Promise.all([
    prisma.siteSetting.findUnique({where:{key:emailSettingsKey}}),
    prisma.leadMail.findMany({take:50,orderBy:{createdAt:"desc"},select:{
      id:true,kind:true,state:true,attempts:true,createdAt:true,failure:true,providerId:true,
    }}),
  ]);
  const configured = mailConfigured();
  return <div className="space-y-5">
    <EmailPreferences settings={emailSettings(setting?.value)} />
    <EmailTest configured={configured} />
    <section className="space-y-3 rounded-xl border bg-white p-5">
      <h2 className="text-xl font-bold">Delivery log</h2>
      <p className="text-sm">Sent means Resend accepted the message. Check its delivery activity for inbox or bounce status.</p>
      {logs.length ? <div className="overflow-auto"><table className="w-full text-left text-sm">
        <thead><tr>{["Created (Chennai)","Type","State","Attempts","Result","Action"].map(heading=><th className="border-b p-2" key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{logs.map(job=><tr key={job.id} className="border-b">
          <td className="p-2">{job.createdAt.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})}</td>
          <td className="p-2 capitalize">{job.kind}</td><td className="p-2 capitalize">{job.state}</td><td className="p-2">{job.attempts}</td>
          <td className="p-2">{job.failure || job.providerId || "—"}</td>
          <td className="p-2">{configured && ["failed","pending"].includes(job.state) && <EmailRetry id={job.id}/>}</td>
        </tr>)}</tbody></table></div> : <p>No messages queued yet.</p>}
    </section>
  </div>;
}
