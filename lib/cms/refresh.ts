import "server-only";

export async function refreshPublicContent() {
  const origin = process.env.CMS_PUBLIC_ORIGIN;
  const secret = process.env.CMS_REVALIDATION_SECRET;
  if (!origin || !secret) return null;
  try {
    const response = await fetch(new URL("/api/content-revalidate",origin),{
      method:"POST",headers:{authorization:"Bearer "+secret},redirect:"error",signal:AbortSignal.timeout(4000),
    });
    return response.ok;
  } catch { return false; }
}
