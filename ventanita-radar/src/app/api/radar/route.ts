// Person B. POST /api/radar  { address, businessType, lang, lat?, lon? } -> RadarResponse
import { geocode } from "@/lib/geocode";
import { newBusinessesNear } from "@/lib/county";
import { webSignals } from "@/lib/web";
import { writeBrief } from "@/lib/brief";
import type { RadarRequest, RadarResponse } from "@/lib/types";

export const maxDuration = 120;

export async function POST(req: Request) {
  const t0 = Date.now();
  try {
    const body = (await req.json()) as RadarRequest;
    if (!body.address || !body.businessType) {
      return Response.json({ ok: false, error: "Address and business type are required." } satisfies RadarResponse, { status: 400 });
    }
    if (!process.env.ANTHROPIC_API_KEY || !process.env.TAVILY_API_KEY) {
      return Response.json({ ok: false, error: "Missing API keys. Add them to .env.local and restart." } satisfies RadarResponse, { status: 500 });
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

    return Response.json({
      ok: true,
      brief,
      meta: {
        ...point,
        countyRecords: neighbors.length,
        webSources: web.length,
        seconds: Math.round((Date.now() - t0) / 1000),
      },
    } satisfies RadarResponse);
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, error: (e as Error).message ?? "Something went wrong." } satisfies RadarResponse, { status: 500 });
  }
}
