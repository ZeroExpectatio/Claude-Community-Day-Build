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
- newNeighbors: list the county records, competitors first. Keep isCompetitor exactly as given.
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
  return res.parsed_output;
}
