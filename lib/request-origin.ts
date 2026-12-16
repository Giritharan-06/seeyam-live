import type { NextRequest } from "next/server";

export function sameRequestOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (origin === request.nextUrl.origin) return true;
  const host = request.headers.get("host");
  const receivedOrigin = `${request.nextUrl.protocol}//${host}`;
  if (process.env.NODE_ENV === "development") return Boolean(host) && origin === receivedOrigin;

  // Next can normalize the loopback IP even when serving an optimized local build.
  if (!process.env.VERCEL && request.nextUrl.protocol === "http:" && request.nextUrl.hostname === "localhost" &&
      host === request.nextUrl.host.replace(/^localhost/, "127.0.0.1")) {
    return origin === receivedOrigin;
  }

  const configuredOrigin = process.env.PORTAL_ORIGIN;
  if (!configuredOrigin || origin !== configuredOrigin) return false;
  return origin === `https://${host}`;
}
