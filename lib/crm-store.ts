import { randomUUID } from "node:crypto";
import { emailSettings, emailSettingsKey } from "./lead-email-settings";
import { Prisma, type Lead, type PrismaClient } from "@prisma/client";
import {
  INITIAL_HERO_MEDIA,
  type HeroMediaSettings,
  type LeadData,
} from "./mock-data";
import type { mockDb } from "./mock-db";

function lead(row: Lead): LeadData {
  return {
    ...row,
    courseId: row.courseId ?? "",
    branchId: row.branchId ?? "",
    source: row.source ?? undefined,
    reason: row.reason as LeadData["reason"],
    brochureUrl: row.brochureUrl ?? undefined,
    notes: (row.notes ?? []) as unknown as LeadData["notes"],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
function note(text: string, author: string) {
  return {
    id: randomUUID(),
    text,
    author,
    timestamp: new Date().toISOString(),
  };
}
export function crmStore(p: PrismaClient) {
  async function editLead(
    id: string,
    author: string,
    text?: string,
    status?: LeadData["status"],
  ) {
    return p.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM leads WHERE id = ${id} FOR UPDATE`;
      const row = await tx.lead.findUnique({ where: { id } });
      if (!row) return null;
      const message =
        text ||
        (status && status !== row.status
          ? `Status updated from ${row.status} to ${status}`
          : "");
      const notes = message
        ? [note(message, author), ...lead(row).notes]
        : undefined;
      return lead(
        await tx.lead.update({
          where: { id },
          data: { status, notes: notes?.map((n) => ({ ...n })) },
        }),
      );
    });
  }
  return {
    getLeadById: async (id: string) => {
      const row = await p.lead.findUnique({ where: { id } });
      return row ? lead(row) : undefined;
    },
    getLeads: async (params: (NonNullable<Parameters<typeof mockDb.getLeads>[0]> & {sort?:"newest"|"oldest"}) = {}, ids?: string[]) => {
      const {
        status,
        branchId,
        courseId,
        search,
        sort,
        page = 1,
        pageSize = 10,
      } = params;
      const where: Prisma.LeadWhereInput = {
        id: ids && {in:ids},
        status: status === "ALL" ? undefined : (status as LeadData["status"]),
        branchId: branchId === "ALL" ? undefined : branchId,
        courseId: courseId === "ALL" ? undefined : courseId,
        OR: search
          ? ["fullName", "email", "phone"].map((key) => ({
              [key]: { contains: search, mode: "insensitive" },
            }))
          : undefined,
      };
      const [rows, total] = await p.$transaction([
        p.lead.findMany({
          where,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: [{ createdAt: sort === "oldest" ? "asc" : "desc" }, {id:"asc"}],
        }),
        p.lead.count({ where }),
      ]);
      return {
        leads: rows.map(lead),
        total,
        page,
        totalPages: Math.ceil(total / pageSize) || 1,
      };
    },
    createLead: async ({
      initialNote,
      metadata,
      emailAlert,
      ...d
    }: Parameters<typeof mockDb.createLead>[0] & {metadata?: Prisma.InputJsonObject; reason?: LeadData["reason"];emailAlert?:boolean}) => {
      const email = d.email.trim().toLowerCase();
      return p.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${email + "|" + d.courseId},0))`;
        const [existing] = await tx.$queryRaw<
          Lead[]
        >`SELECT * FROM leads WHERE lower(email)=${email} AND "courseId"=${d.courseId} ORDER BY "createdAt" DESC LIMIT 1 FOR UPDATE`;
        if (existing) {
          const notes = [
            note(
                "Repeated inquiry via " + (d.source || "Website Form"),
              "System",
            ),
            ...lead(existing).notes,
          ];
          return lead(
            await tx.lead.update({
              where: { id: existing.id },
              data: {
                notes: notes.map((n) => ({ ...n })) as Prisma.InputJsonValue,
              },
            }),
          );
        }
        const created = await tx.lead.create({
            data: {
              ...d,
              email,
              notes: [note(initialNote || "Inquiry received", "System")],
            },
          });
        if (metadata) await tx.siteSetting.create({data:{key:"leadContext:"+created.id,value:metadata}});
        if (emailAlert) {
          const settings = emailSettings((await tx.siteSetting.findUnique({where:{key:emailSettingsKey}}))?.value);
          if (settings.instant) {
            const course = await tx.course.findUnique({where:{id:d.courseId},select:{title:true}});
            const location = [metadata?.city,metadata?.district,metadata?.state].filter(Boolean).join(", ");
            await tx.leadMail.create({data:{
              id:"lead-alert-"+created.id,kind:"instant",
              payload:{to:settings.recipients,subject:"New SEEYAM enquiry",
                text:[
                  "Name: "+created.fullName,"Email: "+created.email,"Phone: "+created.phone,
                  "Course: "+(course?.title || "Unspecified"),"Location: "+(location || "Unspecified"),
                  "Source: "+(created.source || "Website"),
                  "Time (Chennai): "+created.createdAt.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"}),
                ].join("\n")},
            }});
            return {...lead(created),createdFresh:true,mailJobId:"lead-alert-"+created.id};
          }
        }
        return {...lead(created),createdFresh:true};
      });
    },
    updateLeadStatus: (
      id: string,
      status: LeadData["status"],
      text?: string,
      author = "Counselor Team",
    ) => editLead(id, author, text, status),
    addLeadNote: (id: string, text: string, author = "Counselor") =>
      editLead(id, author, text),
    getStats: async (ids?: string[]) => {
        const scope = {id: ids && {in:ids}};
      const day = new Date(Date.now() + 19800000).toISOString().slice(0,10);
      const today = new Date(day + "T00:00:00+05:30");
      const [
        totalLeads,
        newToday,
        totalEnrolled,
        inPipeline,
        uncontacted,
        contacted,
        due,
      ] = await p.$transaction([
        p.lead.count({where:scope}),
        p.lead.count({ where: { ...scope, createdAt: { gte: today } } }),
        p.lead.count({ where: { ...scope, status: "ENROLLED" } }),
        p.lead.count({
          where: { ...scope, status: { in: ["CONTACTED", "COUNSELING"] } },
        }),
        p.lead.count({where:{...scope,status:"NEW"}}),
        p.lead.count({where:{...scope,status:"CONTACTED"}}),
        p.siteSetting.findMany({where:{key:ids ? {in:ids.map(id=>"leadFollowUp:"+id)} : {startsWith:"leadFollowUp:"}},select:{value:true}}),
      ]);
      const scopedRows = ids ? Prisma.sql`l.id = ANY(${ids}::text[])` : Prisma.sql`TRUE`;
      const [courses, sources, locations, trend] = await Promise.all([
        p.lead.groupBy({where:scope,by:["courseId"],orderBy:{courseId:"asc"},_count:{_all:true}}),
        p.lead.groupBy({where:scope,by:["source"],orderBy:{source:"asc"},_count:{_all:true}}),
        p.$queryRaw<{label:string;count:number}[]>`
          SELECT s.value->>'city' AS label, count(*)::int AS count
          FROM leads l JOIN site_settings s ON s.key = 'leadContext:' || l.id
          WHERE ${scopedRows} AND NULLIF(s.value->>'city','') IS NOT NULL
          GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 8
        `,
        p.$queryRaw<{day:string;label:string|null;count:number}[]>`
          SELECT to_char(l."createdAt" + interval '330 minutes', 'YYYY-MM-DD') AS day,
            l."courseId" AS label, count(*)::int AS count
          FROM leads l
          WHERE ${scopedRows} AND l."createdAt" >= ${new Date(+today - 6*86400000)}
          GROUP BY 1,2 ORDER BY 1,2
        `,
      ]);
      return {
        totalLeads,
        newToday,
        totalEnrolled,
        inPipeline,
        uncontacted,
        contacted,
        overdue: due.filter(row => typeof row.value === "string" && row.value < day).length,
        courses: courses.map(row => ({label:row.courseId, count:row._count._all})),
        sources: sources.map(row => ({label:row.source, count:row._count._all})),
        locations,
        trend,
        conversionRate:
          (totalLeads ? (100 * totalEnrolled) / totalLeads : 0).toFixed(1) +
          "%",
      };
    },
    getHeroMedia: async () => ({
      ...INITIAL_HERO_MEDIA,
      ...((await p.siteSetting.findUnique({ where: { key: "heroMedia" } }))
        ?.value as Partial<HeroMediaSettings>),
    }),
    updateHeroMedia: async (d: Partial<HeroMediaSettings>) => {
      await p.$executeRaw`INSERT INTO site_settings (key,value) VALUES ('heroMedia',${JSON.stringify(d)}::jsonb)
        ON CONFLICT (key) DO UPDATE SET value=site_settings.value || EXCLUDED.value`;
      return {
        ...INITIAL_HERO_MEDIA,
        ...((
          await p.siteSetting.findUniqueOrThrow({ where: { key: "heroMedia" } })
        ).value as Partial<HeroMediaSettings>),
      };
    },
  };
}
