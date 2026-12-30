import { querySitePublic } from "@/lib/database";
import { isOrigin, steps } from "@/lib/quality-flow";

export const runtime = "nodejs";

// A browser can only increment a fixed counter. Contact and sales counts come from the CMS.
export async function POST(request: Request) {
  const headers = request.headers;
  if (headers.get("origin") !== new URL(request.url).origin ||
      headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 });
  if (headers.get("content-type")?.split(";")[0] !== "application/json" ||
      Number(headers.get("content-length") ?? Infinity) > 512) return new Response(null, { status: 400 });
  const data = await request.json().catch(() => null);
  if (!data || !isOrigin(data.origin) || !steps.includes(data.step) || Object.keys(data).length !== 2) {
    return new Response(null, { status: 400 });
  }
  if (process.env.VERCEL_ENV !== "production" || new URL(request.url).hostname !== "acoru.jp" ||
      /bot|spider|crawler|lighthouse|headless/i.test(headers.get("user-agent") ?? "") ||
      headers.get("dnt") === "1" || headers.get("sec-gpc") === "1") return new Response(null, { status: 204 });
  try {
    const [row] = await querySitePublic<{ recorded: boolean }>(
      "SELECT site_public.record_quality_step($1, $2) AS recorded", [data.origin, data.step],
    );
    return new Response(null, { status: row?.recorded ? 204 : 422 });
  } catch {
    console.error("[quality-step] Recording unavailable.");
    return new Response(null, { status: 503 });
  }
}
