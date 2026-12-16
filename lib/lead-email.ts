import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { digestDay, emailSettings, emailSettingsKey } from "./lead-email-settings";
import { csvCell, leadWorkbook } from "./lead-spreadsheet";

type Payload = {
  from?: string;
  to: string[];
  subject: string;
  text: string;
  attachments?: {filename:string;content:string}[];
};

export function mailConfigured() {
  const sender = process.env.LEAD_DIGEST_FROM?.trim();
  return Boolean(process.env.RESEND_API_KEY && sender && /[^\s@]+@[^\s@]+\.[^\s@>]+>?$/.test(sender)
    && !/@(?:gmail|yahoo|hotmail|outlook)\.com>?$/i.test(sender));
}

export async function deliverLeadMail(id: string, manual = false) {
  if (!mailConfigured()) return "Sender configuration is required.";
  const now = new Date();
  const job = await prisma.leadMail.findUnique({where:{id}});
  if (!job?.payload || job.state === "sent") return "Nothing to send.";
  if (job.state === "review") return "Check this message in Resend before sending again.";
  if ((job.state === "sending" || !manual) && job.availableAt > now) return "Delivery is already scheduled.";
  const payload = job.payload as Payload;
  const request = {...payload,from:payload.from ?? process.env.LEAD_DIGEST_FROM!};
  if (job.kind !== "test") {
    const settings = emailSettings((await prisma.siteSetting.findUnique({where:{key:emailSettingsKey}}))?.value);
    const enabled = job.kind === "instant" ? settings.instant : settings.digest;
    if (!enabled || payload.to.some(recipient=>!settings.recipients.includes(recipient))) {
      await prisma.leadMail.updateMany({where:{id,state:job.state,attempts:job.attempts},
        data:{state:"cancelled",payload:Prisma.DbNull,failure:"Delivery preferences changed."}});
      return "Delivery preferences changed.";
    }
  }
  const cutoff = new Date(+now - 23*3600000);
  if (job.firstAttempt && job.firstAttempt < cutoff) {
    await prisma.leadMail.updateMany({where:{id,state:job.state,attempts:job.attempts},
      data:{state:"review",payload:Prisma.DbNull,failure:"Delivery could not be confirmed within the retry window."}});
    return "Retry window expired. Check Resend before sending again.";
  }
  const attempts = job.attempts+1;
  const claim = await prisma.leadMail.updateMany({
    where:{id,state:job.state,attempts:job.attempts},
    data:{state:"sending",attempts,firstAttempt:job.firstAttempt ?? now,availableAt:new Date(+now+60000),payload:request},
  });
  if (!claim.count) return "Delivery is already in progress.";

  let providerId: string | undefined;
  let failure = "Resend could not be reached.";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method:"POST",
      headers:{Authorization:"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":id},
      body:JSON.stringify(request),
      signal:AbortSignal.timeout(8000),
    });
    if (response.ok) {
      const result = await response.json();
      if (typeof result.id === "string") providerId = result.id;
      else failure = "Resend did not return a message ID.";
    } else failure = "Resend returned HTTP "+response.status+".";
  } catch { /* keep a safe error for the log */ }
  const delay = Math.min(3600,60*2**Math.min(6,attempts-1))*1000;
  await prisma.leadMail.updateMany({where:{id,state:"sending",attempts},data:providerId ?
    {state:"sent",sentAt:new Date(),failure:null,providerId,payload:Prisma.DbNull} :
    {state:"failed",availableAt:new Date(Date.now()+delay),failure},
  });
  return providerId ? "Accepted by Resend." : failure;
}

export async function enqueueLeadDigest(now = new Date()) {
  const settings = emailSettings((await prisma.siteSetting.findUnique({where:{key:emailSettingsKey}}))?.value);
  if (!settings.digest) return;
  const window = digestDay(now,settings.time);
  const id = "lead-digest-"+window.day;
  const existing = await prisma.leadMail.findUnique({where:{id},select:{id:true}});
  const legacy = await prisma.siteSetting.findUnique({where:{key:"leadDigest:"+window.day}});
  if (existing || legacy) return;
  const leads = await prisma.lead.findMany({
    where:{createdAt:{gte:window.start,lt:window.end}},
    select:{fullName:true,source:true,createdAt:true,status:true,course:{select:{title:true}}},orderBy:{createdAt:"asc"},
  });
  if (!leads.length) return;
  const rows = [["Time (Chennai)","Status",...(settings.includeNames?["Name"]:[]),...(settings.includeCourses?["Course"]:[]),...(settings.includeSources?["Source"]:[])],
    ...leads.map(lead=>[lead.createdAt.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"}),lead.status,
      ...(settings.includeNames?[lead.fullName]:[]),...(settings.includeCourses?[lead.course?.title || ""]:[]),
      ...(settings.includeSources?[lead.source || ""]:[])])];
  const totals = new Map<string,number>();
  for (const lead of leads) totals.set(lead.status,(totals.get(lead.status) ?? 0)+1);
  const payload: Payload = {
    to:settings.recipients, subject:"SEEYAM enquiries · "+window.day,
    text:`${leads.length} enquiries on ${window.day} (Chennai time).\n\n`+[...totals].map(([status,count])=>status+": "+count).join("\n"),
    attachments:[
      {filename:`leads-${window.day}.csv`,content:Buffer.from("\ufeff"+rows.map(row=>row.map(csvCell).join(",")).join("\r\n")).toString("base64")},
      {filename:`leads-${window.day}.xlsx`,content:Buffer.from(await leadWorkbook(rows)).toString("base64")},
    ],
  };
  await prisma.leadMail.createMany({data:[{id,kind:"digest",payload}],skipDuplicates:true});
}

export async function drainLeadMail() {
  await enqueueLeadDigest();
  if (!mailConfigured()) return {configured:false,processed:0};
  const jobs = await prisma.leadMail.findMany({
    where:{state:{in:["pending","failed","sending"]},availableAt:{lte:new Date()}},
    select:{id:true},orderBy:{availableAt:"asc"},take:5,
  });
  for (const job of jobs) await deliverLeadMail(job.id);
  return {configured:true,processed:jobs.length};
}
