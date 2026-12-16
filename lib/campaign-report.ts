import "server-only";
import { prisma } from "./db";

export async function campaignReport(days:number) {
  const start=new Date(Date.now()-days*86400000);
  return prisma.$queryRaw<{
    campaign:string;source:string;medium:string;landing:string;referrer:string;leads:number;demos:number;enrolled:number;
  }[]>`
    WITH attribution AS (
      SELECT l.status,l.reason,
        coalesce(nullif(s.value->'utm'->>'utm_campaign',''),
          nullif(split_part(l.source,' · Campaign: ',2),''),'Unattributed') AS campaign,
        coalesce(nullif(s.value->'utm'->>'utm_source',''),nullif(split_part(l.source,' · Campaign: ',1),''),'Unspecified') AS source,
        coalesce(nullif(s.value->'utm'->>'utm_medium',''),'—') AS medium,
        coalesce(nullif(s.value->>'landingPage',''),'—') AS landing,
        coalesce(nullif(s.value->>'referrer',''),'—') AS referrer
      FROM leads l LEFT JOIN site_settings s ON s.key='leadContext:' || l.id
      WHERE l."createdAt">=${start}
    )
    SELECT campaign,source,medium,landing,referrer,count(*)::int AS leads,
      (count(*) FILTER (WHERE reason='DEMO_VIDEO'))::int AS demos,
      (count(*) FILTER (WHERE status='ENROLLED'))::int AS enrolled
    FROM attribution GROUP BY 1,2,3,4,5 ORDER BY leads DESC,1,2 LIMIT 100
  `;
}
