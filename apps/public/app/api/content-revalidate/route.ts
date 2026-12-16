import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { tag } from "@/lib/cms/store";
import { seoCacheTag } from "@/lib/seo-store";
import { marketingTag } from "@/lib/marketing-settings";

export async function POST(request: Request) {
  const secret = process.env.CMS_REVALIDATION_SECRET;
  if (!secret || secret.length < 32) return new Response(null,{status:401});
  const expected = Buffer.from("Bearer "+secret);
  const supplied = Buffer.from(request.headers.get("authorization") || "");
  if (supplied.length !== expected.length || !timingSafeEqual(supplied,expected)) return new Response(null,{status:401});
  revalidateTag(tag);
  revalidateTag(seoCacheTag);
  revalidateTag(marketingTag);
  revalidatePath("/","layout");
  return new Response(null,{status:204});
}
