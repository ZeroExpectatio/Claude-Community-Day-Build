// Person B. Claude turns county records + web hits into the owner's brief.
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { BriefSchema, LANGUAGES, type Brief, type Lang } from "./types";
import { COUNTY_SOURCE, type NewBusiness } from "./county";
import type { WebHit } from "./web";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY

const SYSTEM = `You write a weekly "radar" brief for the owner of a small, owner-operated shop in Miami-Dade.
The owner is busy and may not read English well. Write short, plain sentences in the requested language.

Rules:
- Use ONLY the data you are given. Never invent businesses, events, dates, grants, or amounts.
- Every item must use a sourceUrl copied exactly from the data. County records use the county source URL.
- newNeighbors: one item per county record, competitors first. Copy "name" EXACTLY as given (never merge or rename records). Keep isCompetitor exactly as given (the field is called "competitor" in the data).
- Never give an event or place an address or location the source doesn't state. The store's address belongs ONLY to the store. If an event is in another city or neighborhood (e.g. Miami Beach), say so plainly and don't claim it brings people to the owner's street.
- thisWeek: events that bring foot traffic near the store, and road work or closures that block it. Skip anything that is not near the store or not happening soon.
- moneyAndRules: grants that are open or opening soon, and rules that affect this type of business. Skip closed grants.
- If a section has no good data, return an empty list for it. Fewer, true items beat many weak ones.
- actions: exactly 3 concrete moves for this week (e.g. "Put a sign out for Friday's event", "Apply before Jan 9"), each tied to a source.`;

export async function writeBrief(input: {
  address: string;
  businessType: string;
  lang: Lang;
  neighbors: NewBusiness[];
  web: WebHit[];
}): Promise<Brief> {
  const today = new Date().toDateString();
  const user = `Today: ${today}
Store: ${input.businessType} at ${input.address}
Write everything in: ${LANGUAGES[input.lang]}

COUNTY RECORDS (new business tax receipts within ~800 m, newest first; source: ${COUNTY_SOURCE}):
${JSON.stringify(input.neighbors, null, 1)}

WEB RESULTS (from Tavily):
${input.web.map((h, i) => `[${i}] (${h.topic}) ${h.title}\n${h.url}\n${h.published ?? ""}\n${h.content}`).join("\n\n")}`;

  // Try twice: a rare unreadable answer gets one automatic retry before the user sees an error.
  // (The SDK already retries network/rate-limit errors on its own.)
  let lastError = new Error("Claude's answer could not be read. Try again.");
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await client.messages.parse({
        model: "claude-opus-5-5",
        max_tokens: 16000,
        thinking: { type: "adaptive" },
        output_config: { effort: "low", format: zodOutputFormat(BriefSchema) },
        system: SYSTEM,
        messages: [{ role: "user", content: user }],
      });
      if (res.stop_reason === "refusal") throw new Error("Claude declined this request.");
      if (!res.parsed_output) throw new Error("Claude's answer could not be read. Try again.");
      return enforceSources(res.parsed_output, input);
    } catch (e) {
      lastError = e as Error;
      console.error(`[claude] attempt ${attempt} failed:`, lastError.message);
    }
  }
  throw lastError;
}

// Guard: drop anything whose source isn't one we actually gave Claude,
// and keep the competitor tag and names exactly as the county data says.
function enforceSources(b: Brief, input: { neighbors: NewBusiness[]; web: WebHit[] }): Brief {
  const allowed = new Set([COUNTY_SOURCE, ...input.web.map((h) => h.url)]);
  const ok = (u: string) => allowed.has(u);
  const byName = new Map(input.neighbors.map((n) => [n.name.toLowerCase(), n]));
  return {
    ...b,
    actions: b.actions.filter((a) => ok(a.sourceUrl)).slice(0, 3),
    newNeighbors: b.newNeighbors
      .filter((n) => byName.has(n.name.toLowerCase()))
      .map((n) => ({ ...n, sourceUrl: COUNTY_SOURCE, isCompetitor: byName.get(n.name.toLowerCase())!.competitor }))
      .sort((x, y) => Number(y.isCompetitor) - Number(x.isCompetitor)),
    thisWeek: b.thisWeek.filter((w) => ok(w.sourceUrl)),
    moneyAndRules: b.moneyAndRules.filter((m) => ok(m.sourceUrl)),
  };
}
