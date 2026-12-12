# ☕ Ventanita Radar

**What changed around your shop this week, with sources.**

Built at the **Claude Community × Tavily Build Day, Miami (Dec 12, 2026)**, Main Street track.

Small, owner-operated shops in Miami (cafecito windows, bakeries, salons) don't have time to follow county records, road work, and grant deadlines. Ventanita Radar scans the owner's block and writes a short weekly brief:

- 🆕 **New neighbors:** businesses that just got a license nearby, from Miami-Dade's official records, with **competitors tagged**
- 📅 **This week on your street:** events that bring customers, and road closures that keep them away
- 💰 **Money & rules:** open grants and new rules for that type of business
- ✅ **3 things to do this week**, each tied to a source

It answers in **English, Spanish, or Haitian Creole**, and **every item links to its source**.

---

## How it works

```
Address + business type + language
        │
        ▼
1. Address → map point            US Census geocoder (free, no key)
2. In parallel:
   a. New businesses within ~800 m,   Miami-Dade Local Business Tax records
      last 120 days                    (read directly, or through Tavily Extract)
      + competitor tag                 our own rule (src/lib/competitor.ts)
   b. 4 live web searches             Tavily Search: events, road closures,
                                       grants, rules
3. Claude writes the brief            Claude (claude-opus-5-5), structured JSON
        │
        ▼
Source guard: anything whose link wasn't in the real data is dropped,
and county business names are kept exactly as recorded.
```

**Why you can trust it**
- Competitor tags come from a rule in our code, not from the AI guessing.
- Claude may only use links it was given; anything else is removed before it reaches the screen.
- County names are matched exactly to the official records.

**Built for a live demo**
- Repeat scans of the same shop load instantly (results are kept for 15 minutes).
- If Claude's answer can't be read, it retries once on its own.
- Any web search slower than 10 seconds is skipped so one slow site can't freeze a scan.
- 📋 **Copy for WhatsApp** turns the brief into a message the owner can send to their staff.

---

## Tech

| Part | Tool |
|------|------|
| App | Next.js (App Router), React, Tailwind CSS |
| AI | Claude API (`@anthropic-ai/sdk`) with structured outputs |
| Web data | Tavily Search + Tavily Extract (`@tavily/core`) |
| Local data | Miami-Dade County BusinessTracker (Local Business Tax receipts) |
| Geocoding | US Census Geocoder |

Key files are in `ventanita-radar/src/lib/`: `county.ts`, `web.ts`, `brief.ts`, `competitor.ts`. The API route is `ventanita-radar/src/app/api/radar/route.ts`.

---

## Run it locally

You need Node.js 22+, a Claude API key, and a Tavily API key.

```bash
cd ventanita-radar
npm install
cp .env.example .env.local
```

Open `.env.local` and add your own keys (never commit this file):

```
ANTHROPIC_API_KEY=sk-ant-...
TAVILY_API_KEY=tvly-...
```

Start the app (only reachable from your own computer):

```bash
npm run dev -- -H localhost
```

Open http://localhost:3000 and click a demo preset: **☕ Calle Ocho café**, **🥐 Hialeah bakery**, or **💇🏾 Little Haiti salon**.

---

## What's next

- Weekly brief sent by WhatsApp or SMS
- Alerts when a competitor opens nearby
- More counties (Broward, Palm Beach)

## Demo Link

https://www.loom.com/share/e5370c6ed303407bbac9a618d19312e7

## Team

- Isaac Santiago- https://www.linkedin.com/in/isaac-santiago-664153352?utm_source=share_via&utm_content=profile&utm_medium=member_ios
- Jeremy Hernandez- http://www.linkedin.com/in/jeremy-hernandez-901a93394
- Alani Parhm- www.linkedin.com/in/alani-parhm-619475391

