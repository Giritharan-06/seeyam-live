import { timingSafeEqual } from "node:crypto";
import { drainLeadMail } from "@/lib/lead-email";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request:Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer "+secret);
  if (!secret || supplied.length !== expected.length || !timingSafeEqual(supplied,expected)) {
    return new Response(null,{status:401});
  }
  const result = await drainLeadMail();
  return Response.json(result,{status:result.configured ? 200 : 503});
}
