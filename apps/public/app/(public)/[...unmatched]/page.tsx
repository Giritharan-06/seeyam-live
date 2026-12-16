import { notFound } from "next/navigation";
import { recordMissingPage } from "@/lib/technical-seo";

export const dynamic = "force-dynamic";
export default async function MissingPage({params}:{params:Promise<{unmatched:string[]}>}) {
  await recordMissingPage("/"+(await params).unmatched.join("/"));
  notFound();
}
