import { ecosystem } from "@/lib/ecosystem";
export function GET() {
  return Response.json(ecosystem, {
    headers: {
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
