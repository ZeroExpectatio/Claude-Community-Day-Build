# ☕ Ventanita Radar — Build Print

**Claude Community × Tavily Build Day · Miami · Dec 12, 2026**
**Hard deadline: submit by 4:00 PM ET. Our target: 3:50 PM.**

---

## 1. The pitch (say this to judges)

> Small shop owners in Miami (cafecito windows, bakeries, salons) don't have time to follow county records, road work, and grant deadlines.
> **Ventanita Radar** scans your block and tells you what changed this week: new competitors that just got their business license, events that bring customers, road work that blocks them, and grants you can apply for. It answers in **English, Spanish, or Haitian Creole**, and **every item links to its source.**

**Track:** Main Street (helping locals build a business and compete).

---

## 2. How it works

```
User types: address + business type + language
        │
        ▼
/api/radar  (src/app/api/radar/route.ts)
  1. Address → lat/lon            src/lib/geocode.ts   (US Census geocoder, free, no key)
  2. In parallel:
     a. New businesses ≤800 m,    src/lib/county.ts    (Miami-Dade business tax records,
        last 120 days                                   read through Tavily Extract)
        + competitor tag          src/lib/competitor.ts (OUR rule, not the model's)
     b. 4 web searches            src/lib/web.ts       (Tavily Search: events, road
                                                        closures, grants, rules)
  3. Claude writes the brief      src/lib/brief.ts     (claude-opus-5-5, structured JSON,
                                                        sources required, in chosen language)
        │
        ▼
UI (src/app/page.tsx): headline · 3 actions · New neighbors · This week · Money & rules
"NEW since last scan" badge = Monitor-lite (saved in the browser)
```

**Shared contract:** `src/lib/types.ts`. Both people code against it. Change it only together.

---

## 3. Setup (both people, 5 minutes)

1. Get the project folder onto both laptops (GitHub private repo, AirDrop, or USB).
2. In the project folder:
   ```bash
   npm install
   cp .env.example .env.local
   ```
3. Open `.env.local` and paste **your own** keys. Never paste keys in chat, Slack, or code.
   ```
   ANTHROPIC_API_KEY=   ← from console.anthropic.com (hackathon org)
   TAVILY_API_KEY=      ← from app.tavily.com
   ```
4. Run it:
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000 and click **☕ Calle Ocho café**. You should get a full brief in ~20–40 s.

---

## 4. The 2-person split

Both people work **at the same time** on different files, so you never conflict.

### 👤 Person A: Screen + Demo (owns `src/app/page.tsx`, `src/app/layout.tsx`)

| # | Task | Done when |
|---|------|-----------|
| A1 | Run the app, click all 3 presets, note anything ugly or confusing | List of fixes |
| A2 | Polish the look: colors, spacing, phone width (resize browser to ~390 px) | Looks good on a phone |
| A3 | Check Spanish + Kreyòl labels in `UI` read naturally (ask a native speaker nearby if you can) | Labels fixed |
| A4 | Write the 2-minute demo script (section 6) and practice it once | Script ready |
| A5 | **3:30 PM** Record the demo video (QuickTime → New Screen Recording, or Loom) | Video saved |
| A6 | **3:50 PM** Submit: video + repo link + 2-line description | Submitted ✅ |

### 👤 Person B: Brain + Data (owns everything in `src/lib/` and `src/app/api/`)

| # | Task | Done when |
|---|------|-----------|
| B1 | Run all 3 presets. Check the terminal for errors | All 3 return a brief |
| B2 | **Write `isCompetitor()` in `src/lib/competitor.ts`** (the one TODO) | Calle Ocho café shows 100 MONTADITOS as Competitor |
| B3 | Check that every source link in the brief opens a real page. If Claude uses a wrong URL, tighten the prompt in `brief.ts` | No dead links |
| B4 | If "This week" is empty for a preset, tune the queries in `web.ts` (add the neighborhood name, e.g. "Little Havana") | Each preset has ≥1 event |
| B5 | If a scan takes >45 s: lower `maxResults` in `web.ts` to 3 | Under ~40 s |
| B6 | Stretch (only if all above are done by 3:15): add the address bar text "Last scanned: …" | — |

**Rule:** if something breaks and you can't fix it in 10 minutes, **cut it** and move on. A working demo beats a perfect one.

---

## 5. Timeline

| Time (ET) | Person A | Person B |
|-----------|----------|----------|
| now–2:30 | Setup, A1 | Setup, B1 |
| 2:30–3:10 | A2, A3 | B2, B3, B4 |
| 3:10–3:30 | A4 practice | B5, final test of all 3 presets |
| 3:30–3:50 | **Record demo** (B drives the laptop, A talks, or vice-versa) | |
| **3:50** | **SUBMIT** | |

---

## 6. Demo script (2 minutes)

1. **Problem (15 s):** "Rosa runs a cafecito window on Calle Ocho. She opens at 6 AM, closes at 6 PM. She doesn't read county records or city agendas. But they decide her week."
2. **Scan (20 s):** Click **☕ Calle Ocho café**. Point at the loading steps: "It's reading Miami-Dade's official business records and searching the live web with Tavily."
3. **New neighbors (25 s):** "A competitor opened two blocks away. Here's the official county record." Click the source link.
4. **This week + money (25 s):** Point at an event and a grant. "Every line has a source. Nothing is made up."
5. **Language (20 s):** Click **💇🏾 Little Haiti salon**. "Same thing in Haitian Creole for a salon owner in Little Haiti."
6. **Close (15 s):** "Claude decides what matters. Tavily brings the real-time proof. Built today in Miami."

---

## 7. Not doing (on purpose)

- Accounts / login: not needed for the demo.
- SMS / WhatsApp delivery: great next step, but no time today.
- Real weekly schedule: "Scan" button + "NEW since last scan" shows the same idea.
- Map view: nice, costs 30+ min.
- Deploying to Vercel: optional, only if everything else is done.

## 8. Known risks + fixes

| Risk | Fix |
|------|-----|
| County site blocks direct requests | Code already falls back to Tavily Extract |
| Census geocoder can't find an address | Presets carry backup lat/lon |
| Road closures come back empty | Card hides gracefully; talk about events instead |
| Claude refuses or returns bad JSON | Error message shows; just click the preset again |
