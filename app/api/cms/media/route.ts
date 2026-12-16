import { cmsAdmin } from "@/lib/cms/store";
import { uploadImage, maxBytes } from "@/lib/cms/media";
import { allowedRequest, recordSecurityEvent } from "@/lib/security-events";
import { sameRequestOrigin } from "@/lib/request-origin";
import type { NextRequest } from "next/server";
export async function POST(req: NextRequest) {
  if (!sameRequestOrigin(req))
    return new Response(null, { status: 403 });
  const actor = await cmsAdmin().catch(() => null);
  if (!actor) return new Response(null, { status: 403 });
  if (Number(req.headers.get("content-length")) > maxBytes)
    return Response.json({message:"Maximum upload size is 4 MB."}, {status:413});
  const permitted = await allowedRequest("media-upload", actor.id, 60).catch(() => null);
  if (permitted === null) {
    console.error("[media] upload protection unavailable");
    return Response.json({message:"Uploads are temporarily unavailable."}, {status:503});
  }
  if (!permitted) return Response.json({message:"Too many uploads. Try again later."}, {status:429, headers:{"Retry-After":"900"}});
  const reader = req.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBytes) {
        await reader.cancel();
        return Response.json(
          { message: "Maximum upload size is 4 MB." },
          { status: 413 },
        );
      }
      chunks.push(value);
    }
    const q = new URL(req.url).searchParams;
    const id = await uploadImage(
      Buffer.concat(chunks),
      q.get("name") || "Image",
      q.get("category") || "",
    );
    await recordSecurityEvent("Uploaded image", actor.id);
    return Response.json({ id }, { status: 201 });
  } catch {
    return Response.json(
      {
        message:
          "Upload failed. Check the image format, dimensions and storage settings.",
      },
      { status: 400 },
    );
  }
}
