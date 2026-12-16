import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "./db";

const dayMs = 86_400_000;
const indiaOffsetMs = 19_800_000;

export async function readMarketingDashboard(days: 7 | 28, now = new Date()) {
  const indiaToday = new Date(+now + indiaOffsetMs).toISOString().slice(0, 10);
  const endDay = +new Date(`${indiaToday}T00:00:00Z`);
  const startDay = endDay - (days - 1) * dayMs;
  const from = new Date(startDay).toISOString().slice(0, 10);
  const dates = new URLSearchParams({ from, to: indiaToday });
  const gte = new Date(startDay - indiaOffsetMs);
  const lt = new Date(endDay + dayMs - indiaOffsetMs);
  const [leadRows, published, history] = await Promise.all([
    prisma.$queryRaw<{ day: string; status: string; source: string | null; count: number }[]>`
        SELECT to_char("createdAt" + interval '5 hours 30 minutes', 'YYYY-MM-DD') AS day,
          status::text, source, count(*)::int AS count
        FROM leads
        WHERE "createdAt" >= ${gte} AND "createdAt" < ${lt}
        GROUP BY 1, 2, 3
    `,
    prisma.cmsDocument.count({ where: { published: { not: Prisma.DbNull }, withdrawn: false } }),
    prisma.cmsHistory.findMany({
      take: 4,
      orderBy: { eventId: "desc" },
      select: { eventId: true, kind: true, id: true, action: true, createdAt: true },
    }),
  ]);

  const counts = new Map<string, number>();
  const byStatus = new Map<string, number>();
  const bySource = new Map<string, number>();
  for (const { day, status, source, count } of leadRows) {
    counts.set(day, (counts.get(day) ?? 0) + count);
    byStatus.set(status, (byStatus.get(status) ?? 0) + count);
    const label = source?.split(" · Campaign: ")[0].trim() || "Unspecified";
    bySource.set(label, (bySource.get(label) ?? 0) + count);
  }
  const daily = Array.from({ length: days }, (_, index) => {
    const date = new Date(startDay + index * dayMs).toISOString().slice(0, 10);
    return { date, count: counts.get(date) ?? 0 };
  });
  const rankedSources = [...bySource].sort(([first, a], [second, b]) => b - a || first.localeCompare(second));
  const topSources = rankedSources.slice(0, 4).map(([label, count]) => ({ label, count }));
  const remaining = rankedSources.slice(4).reduce((total, [, count]) => total + count, 0);

  return {
    dates,
    daily,
    total: daily.reduce((total, { count }) => total + count, 0),
    newLeads: byStatus.get("NEW") ?? 0,
    enrolled: byStatus.get("ENROLLED") ?? 0,
    published,
    history,
    sources: remaining ? [...topSources, { label: "Remaining sources", count: remaining }] : topSources,
  };
}
