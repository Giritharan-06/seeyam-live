import { NextResponse, type NextRequest } from "next/server";
import { readRedirects, type RedirectRule } from "../../lib/technical-seo";

let cache: {rules:RedirectRule[];until:number} | undefined;
let loading: Promise<RedirectRule[]> | undefined;
export async function middleware(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  if (!cache || cache.until < Date.now()) {
    loading ??= readRedirects().then(rules=>{
      cache={rules,until:Date.now()+5000};
      return rules;
    }).catch(()=>cache?.rules ?? []).finally(()=>{loading=undefined});
    await loading;
  }
  const rule = cache?.rules.find(item=>item.from===request.nextUrl.pathname);
  if (!rule) return NextResponse.next();
  const target = request.nextUrl.clone();
  target.pathname=rule.to;
  return NextResponse.redirect(target,rule.status);
}

export const config = {
  runtime:"nodejs",
  matcher:["/((?!admin(?:/|$)|api(?:/|$)|_next/|.*\\..*).*)"],
};
