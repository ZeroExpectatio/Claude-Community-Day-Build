// Person B. New businesses near the store, from Miami-Dade's official
// Local Business Tax records (ArcGIS "BusinessTracker" layer).
// We read the county's JSON through Tavily Extract (direct fetch is tried first).
import { tavily } from "@tavily/core";
import { isCompetitor } from "./competitor";

const LAYER =
  "https://gisweb.miamidade.gov/arcgis/rest/services/BusinessTracker/MapServer/0/query";
export const COUNTY_SOURCE = "https://gisweb.miamidade.gov/businesstracker";

export type NewBusiness = {
  name: string;
  category: string;
  address: string;
  opened: string; // ISO date
  competitor: boolean;
};

function buildUrl(lat: number, lon: number, meters: number) {
  const p = new URLSearchParams({
    where: "NEWBUS='Yes'",
    geometry: `${lon},${lat}`,
    geometryType: "esriGeometryPoint",
    inSR: "4326",
    distance: String(meters),
    units: "esriSRUnit_Meter",
    outFields: "BUSNAME,CLASSDESC,BUSSDATE,BUSADDR",
    orderByFields: "BUSSDATE DESC",
    returnGeometry: "false",
    resultRecordCount: "40",
    f: "json",
  });
  return `${LAYER}?${p.toString()}`;
}

async function fetchJson(url: string): Promise<any | null> {
  // 1) direct
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (res.ok) return await res.json();
  } catch {}
  // 2) through Tavily Extract (worked in testing when direct TLS failed)
  try {
    const tv = tavily({ apiKey: process.env.TAVILY_API_KEY! });
    const out = await tv.extract([url], { format: "text" });
    const raw = out.results?.[0]?.rawContent;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function newBusinessesNear(
  lat: number,
  lon: number,
  businessType: string,
  days = 120,
  meters = 800,
): Promise<NewBusiness[]> {
  const data = await fetchJson(buildUrl(lat, lon, meters));
  const cutoff = Date.now() - days * 24 * 3600 * 1000;
  const seen = new Set<string>();
  const out: NewBusiness[] = [];
  for (const f of data?.features ?? []) {
    const a = f.attributes ?? {};
    if (!a.BUSNAME || !a.BUSSDATE || a.BUSSDATE < cutoff) continue;
    const key = `${a.BUSNAME}|${a.BUSADDR}`; // same shop can have several receipts
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      name: a.BUSNAME,
      category: a.CLASSDESC ?? "",
      address: a.BUSADDR ?? "",
      opened: new Date(a.BUSSDATE).toISOString().slice(0, 10),
      competitor: isCompetitor(businessType, a.CLASSDESC ?? "", a.BUSNAME),
    });
  }
  return out.slice(0, 15);
}
