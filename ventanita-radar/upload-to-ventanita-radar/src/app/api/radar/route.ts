// Person B. POST /api/radar  { address, businessType, lang, lat?, lon? } -> RadarResponse
import { geocode } from "@/lib/geocode";
import { newBusinessesNear } from "@/lib/county";
import { webSignals } from "@/lib/web";
import { writeBrief } from "@/lib/brief";
import type { RadarRequest, RadarResponse } from "@/lib/types";

export const maxDuration = 120;

// Instant re-scans: remember each successful result for 15 minutes (in memory, per server).
const CACHE_MS = 15 * 60 * 1000;
const cache = new Map<string, { at: number; data: Extract<RadarResponse, { ok: true }> }>();
const cacheKey = (b: RadarRequest) =>
  [b.address, b.businessType, b.lang ?? "en"].map((s) => s.trim().toLowerCase()).join("|");

export async function POST(req: Request) {
  const t0 = Date.now();
  try {
    const body = (await req.json().catch(() => ({}))) as RadarRequest;
    if (!body.address || !body.businessType) {
      return Response.json({ ok: false, error: "Address and business type are required." } satisfies RadarResponse, { status: 400 });
    }
    if (!process.env.ANTHROPIC_API_KEY || !process.env.TAVILY_API_KEY) {
      return Response.json({ ok: false, error: "Missing API keys. Add them to .env.local and restart." } satisfies RadarResponse, { status: 500 });
    }

    const key = cacheKey(body);
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS) {
      console.log(`[cache] hit for ${key}`);
      return Response.json({ ...hit.data, meta: { ...hit.data.meta, seconds: 0 } } satisfies RadarResponse);
    }

    const point = (await geocode(body.address)) ??
      (body.lat && body.lon ? { lat: body.lat, lon: body.lon } : null);
    if (!point) {
      return Response.json({ ok: false, error: "Couldn't find that address. Try street, city, ZIP." } satisfies RadarResponse, { status: 400 });
    }

    // Neighborhood words for web search: the street part of the address works well enough.
    const area = body.address.split(",").slice(0, 2).join(",");

    const [neighbors, web] = await Promise.all([
      newBusinessesNear(point.lat, point.lon, body.businessType),
      webSignals(area, body.businessType),
    ]);

    const brief = await writeBrief({
      address: body.address,
      businessType: body.businessType,
      lang: body.lang ?? "en",
      neighbors,
      web,
    });

    const data = {
      ok: true as const,
      brief,
      meta: {
        ...point,
        countyRecords: neighbors.length,
        webSources: web.length,
        seconds: Math.round((Date.now() - t0) / 1000),
      },
    };
    cache.set(key, { at: Date.now(), data });
    return Response.json(data satisfies RadarResponse);
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, error: (e as Error).message ?? "Something went wrong." } satisfies RadarResponse, { status: 500 });
  }
}
