import { llmsText } from "@/lib/ecosystem";
import { siteUrl, isSearchIndexable } from "@/lib/seo";
export const dynamic = "force-dynamic";
export function GET() {
  const indexable = isSearchIndexable();
  return new Response(llmsText("club", siteUrl), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": indexable ? "public, max-age=3600" : "no-store",
      ...(!indexable ? { "X-Robots-Tag": "noindex, nofollow" } : {}),
    },
  });
}
