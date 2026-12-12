// Person B. Address -> lat/lon using the free US Census geocoder (no key needed).
export async function geocode(address: string): Promise<{ lat: number; lon: number } | null> {
  const url =
    "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=json&address=" +
    encodeURIComponent(address);
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data = await res.json();
    const match = data?.result?.addressMatches?.[0]?.coordinates;
    if (!match) return null;
    return { lat: match.y, lon: match.x };
  } catch {
    return null;
  }
}
