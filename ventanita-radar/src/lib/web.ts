// Person B. Live web signals via Tavily Search, run in parallel.
import { tavily } from "@tavily/core";

export type WebHit = { topic: string; title: string; url: string; content: string; published?: string };

export async function webSignals(neighborhood: string, businessType: string): Promise<WebHit[]> {
  const tv = tavily({ apiKey: process.env.TAVILY_API_KEY! });
  const month = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });
  const queries: { topic: string; q: string; timeRange?: "week" | "month" | "year" }[] = [
    { topic: "events", q: `${neighborhood} Miami events this week ${month}`, timeRange: "month" },
    { topic: "closures", q: `${neighborhood} Miami road closure construction lane closure ${month}`, timeRange: "month" },
    { topic: "grants", q: `Miami-Dade small business grant applications open ${month}`, timeRange: "month" },
    { topic: "rules", q: `Miami-Dade new rule ordinance ${businessType} small business 2026`, timeRange: "year" },
  ];
  // Any search slower than 10 s is skipped so one slow site can't freeze the scan.
  const withTimeout = <T,>(p: Promise<T>, ms = 10_000) =>
    Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error(`timed out after ${ms / 1000}s`)), ms))]);
  const results = await Promise.allSettled(
    queries.map((x) =>
      withTimeout(tv.search(x.q, { maxResults: 5, searchDepth: "basic", timeRange: x.timeRange }).then((r) =>
        (r.results ?? []).map((h: any) => ({
          topic: x.topic,
          title: h.title,
          url: h.url,
          content: String(h.content ?? "").slice(0, 600),
          published: h.publishedDate,
        })),
      )),
    ),
  );
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[tavily ${queries[i].topic}] FAILED:`, r.reason?.message ?? r.reason);
    else console.log(`[tavily ${queries[i].topic}] ${r.value.length} results`);
  });
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}
