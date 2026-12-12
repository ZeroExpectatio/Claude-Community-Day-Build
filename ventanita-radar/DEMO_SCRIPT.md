# Ventanita Radar: Demo Script (target 2:00)

## Before you hit record (3 min)
- Run `npm run dev -- -H localhost` and open http://localhost:3000. Browser zoom ~125% so text reads on video.
- **Pre-scan so there's no waiting on camera:** open 2 tabs.
  - Tab 1: click **☕ Calle Ocho café**, wait for the result (~20 s).
  - Tab 2: click **💇🏾 Little Haiti salon**, wait for the result.
- Close Slack, notifications, and any tab showing keys. Never show `.env.local`.
- Record with QuickTime (File → New Screen Recording) or Loom. One take is fine.

> Results come from live data, so wording can change between scans. Point at what's on screen; the beats below stay the same.

---

## 0:00–0:15 · The problem (on the home screen)
"Meet Rosa. She runs a cafecito window on Calle Ocho. She opens at 6 AM and closes at 6 PM.
She doesn't have time to read county records, city news, or grant pages, but they decide how her week goes."

## 0:15–0:30 · What it does (click ☕ Calle Ocho café, or switch to Tab 1)
"Ventanita Radar scans her block. It reads Miami-Dade's official business records, searches the live web with Tavily, and Claude turns it into one short brief in Spanish, because that's her language."
*(If scanning live, point at the checklist steps while it loads.)*

## 0:30–0:50 · Headline + 3 actions (top of the result)
"First, the one thing that matters this week, plus three things to do."
*Point at the headline (G20 traffic / weekend theater event).*
"Every line has a **source** link. Nothing is made up."
*Click one `fuente` link → show the real page → come back.*

## 0:50–1:10 · New neighbors (scroll to 🆕 Vecinos nuevos)
"These businesses got their license near her in the last few months, straight from county records."
*Point at the red **Competencia** tag (El Toro Loco / Éxito Salvadoreño).*
"Competitors are tagged by **our own rule**, not by the AI guessing. Everything else is a neighbor whose staff and customers could become her customers."

## 1:10–1:25 · This week + money (scroll down)
"Here's what's happening on her street: events that bring foot traffic and road closures that block it, plus grants and new rules for her type of business."

## 1:25–1:45 · Language switch (switch to Tab 2: Little Haiti salon)
"Same tool for a salon owner in Little Haiti, in **Haitian Creole**. English, Spanish, and Kreyòl: the three languages Miami actually speaks."
*Point at a grant or rule card.*

## 1:45–2:00 · Close (back to the top)
"Claude decides what matters. Tavily brings real-time proof. Miami-Dade's own records keep it honest.
Ventanita Radar: what changed around your shop this week, with sources. Built today in Miami."

---

## If something goes wrong while recording
- **Scan errors:** click the preset again (Claude rarely needs a second try).
- **A card is empty:** skip it and say "quiet week on that front."
- **Over 2:00:** cut the language switch to 10 s.

## Judge Q&A (one line each)
- **Where does the data come from?** Miami-Dade Local Business Tax records (official), plus Tavily live web search.
- **How do you stop hallucinations?** Our code drops any item whose link wasn't in the real data and keeps county names exactly as recorded.
- **How do you use Tavily?** Search (events, closures, grants, rules) and Extract (reading the county's data feed when direct access fails).
- **What's next?** A weekly WhatsApp/SMS brief and alerts when a competitor opens nearby.
