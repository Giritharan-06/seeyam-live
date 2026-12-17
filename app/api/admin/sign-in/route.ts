import { NextRequest, NextResponse } from "next/server";
import { loginAction } from "@/actions/auth";
import type { LoginInput } from "@/lib/validations/auth-schema";
import { sameRequestOrigin } from "@/lib/request-origin";

export async function POST(request: NextRequest) {
  if (!sameRequestOrigin(request)) {
    return NextResponse.json({ success: false, message: "Reload the sign-in page and try again." }, { status: 403 });
  }

  let input: LoginInput;
  const reader = request.body?.getReader();
  if (!reader || !request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ success: false, message: "Invalid sign-in request." }, { status: 400 });
  }
  try {
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel().catch(() => undefined);
        return NextResponse.json({ success: false, message: "Sign-in request is too large." }, { status: 413 });
      }
      chunks.push(value);
    }
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return NextResponse.json({ success: false, message: "Invalid sign-in request." }, { status: 400 });
  }

  const { success, message, throttled, statusCode = success ? 200 : 500 } = await loginAction(input);
  return NextResponse.json({ success, message }, {
    status: statusCode,
    headers: throttled ? { "Retry-After": "900" } : undefined,
  });
}
