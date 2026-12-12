"use client";
// Person A. The one screen: form -> loading -> brief with 3 cards.
import { useEffect, useState } from "react";
import type { Brief, Lang, RadarRequest, RadarResponse } from "@/lib/types";

const PRESETS: (RadarRequest & { label: string })[] = [
  { label: "☕ Calle Ocho café", address: "1637 SW 8th St, Miami, FL 33135", businessType: "cafecito window / Cuban coffee shop", lang: "es", lat: 25.7656, lon: -80.2195 },
  { label: "🥐 Hialeah bakery", address: "1 W 49th St, Hialeah, FL 33012", businessType: "bakery", lang: "es", lat: 25.8576, lon: -80.2781 },
  { label: "💇🏾 Little Haiti salon", address: "5900 NE 2nd Ave, Miami, FL 33137", businessType: "hair salon", lang: "ht", lat: 25.8297, lon: -80.1932 },
];

const UI = {
  en: { scan: "Scan my block", scanning: "Scanning your block…", actions: "Do this week", neighbors: "New neighbors", week: "This week on your street", money: "Money & rules", competitor: "Competitor", none: "Nothing new found.", source: "source", newSince: "NEW since last scan" },
  es: { scan: "Escanear mi cuadra", scanning: "Escaneando tu cuadra…", actions: "Haz esto esta semana", neighbors: "Vecinos nuevos", week: "Esta semana en tu calle", money: "Dinero y reglas", competitor: "Competencia", none: "Nada nuevo.", source: "fuente", newSince: "NUEVO desde el último escaneo" },
  ht: { scan: "Eskane blòk mwen", scanning: "N ap eskane blòk ou…", actions: "Fè sa semèn sa a", neighbors: "Nouvo vwazen", week: "Semèn sa a nan lari ou", money: "Lajan ak règ", competitor: "Konkiran", none: "Pa gen anyen nouvo.", source: "sous", newSince: "NOUVO depi dènye eskanè" },
} as const;

const STEPS = ["📍 Finding your block", "🏛️ Reading Miami-Dade business records", "🔎 Searching events, road work, grants (Tavily)", "🧠 Claude is writing your brief"];

export default function Home() {
  const [form, setForm] = useState<RadarRequest>({ address: "", businessType: "", lang: "es" });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<RadarResponse | null>(null);
  const [newSince, setNewSince] = useState<Set<string>>(new Set());
  const t = UI[form.lang];

  useEffect(() => {
    if (!loading) return;
    setStep(0);
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 4000);
    return () => clearInterval(id);
  }, [loading]);

  async function scan(req: RadarRequest) {
    setForm(req);
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/radar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
      const data = (await res.json()) as RadarResponse;
      setResult(data);
      if (data.ok) {
        // "Monitor" lite: compare with the last scan of this address saved in the browser.
        const key = `radar:${req.address}`;
        const prev: string[] = JSON.parse(localStorage.getItem(key) ?? "null") ?? [];
        const names = data.brief.newNeighbors.map((n) => n.name);
        setNewSince(new Set(prev.length ? names.filter((n) => !prev.includes(n)) : []));
        localStorage.setItem(key, JSON.stringify(names));
      }
    } catch {
      setResult({ ok: false, error: "Network error. Is the dev server running?" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 font-sans text-zinc-900">
      <header className="mb-6">
        <h1 className="text-3xl font-bold">☕ Ventanita Radar</h1>
        <p className="text-zinc-600">What changed around your shop this week — with proof. English · Español · Kreyòl</p>
      </header>

      <section className="rounded-2xl border bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p.label} onClick={() => scan(p)} disabled={loading} className="rounded-full border px-3 py-1 text-sm hover:bg-zinc-100 disabled:opacity-50">
              {p.label}
            </button>
          ))}
        </div>
        <form
          className="grid gap-2 sm:grid-cols-[2fr_1fr_auto_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            scan(form);
          }}
        >
          <input required placeholder="Address, city, ZIP" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-lg border px-3 py-2" />
          <input required placeholder="Business type (bakery…)" value={form.businessType} onChange={(e) => setForm({ ...form, businessType: e.target.value })} className="rounded-lg border px-3 py-2" />
          <select value={form.lang} onChange={(e) => setForm({ ...form, lang: e.target.value as Lang })} className="rounded-lg border px-2 py-2">
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="ht">Kreyòl</option>
          </select>
          <button disabled={loading} className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
            {loading ? "…" : t.scan}
          </button>
        </form>
      </section>

      {loading && (
        <section className="mt-6 rounded-2xl border bg-white p-4">
          <p className="mb-2 font-semibold">{t.scanning}</p>
          <ul className="space-y-1 text-sm">
            {STEPS.map((s, i) => (
              <li key={s} className={i <= step ? "text-zinc-900" : "text-zinc-400"}>
                {i < step ? "✅" : i === step ? "⏳" : "▫️"} {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      {result && !result.ok && <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">⚠️ {result.error}</p>}

      {result?.ok && <BriefView brief={result.brief} meta={result.meta} t={t} newSince={newSince} />}
    </main>
  );
}

type T = (typeof UI)[Lang];

function Src({ url, t }: { url: string; t: T }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="ml-1 text-xs text-blue-600 underline">
      {t.source}
    </a>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function BriefView({ brief, meta, t, newSince }: { brief: Brief; meta: Extract<RadarResponse, { ok: true }>["meta"]; t: T; newSince: Set<string> }) {
  return (
    <div className="mt-6 space-y-4">
      <div className="rounded-2xl bg-zinc-900 p-4 text-white">
        <p className="text-lg font-semibold">{brief.headline}</p>
        <p className="mt-1 text-xs text-zinc-400">
          {meta.countyRecords} county records · {meta.webSources} web sources · {meta.seconds}s
        </p>
      </div>

      <Card title={`✅ ${t.actions}`}>
        <ol className="list-decimal space-y-1 pl-5">
          {brief.actions.map((a, i) => (
            <li key={i}>
              {a.text}
              <Src url={a.sourceUrl} t={t} />
            </li>
          ))}
        </ol>
      </Card>

      <Card title={`🆕 ${t.neighbors}`}>
        {brief.newNeighbors.length === 0 && <p className="text-zinc-500">{t.none}</p>}
        <ul className="space-y-2">
          {brief.newNeighbors.map((n, i) => (
            <li key={i} className={`rounded-lg border p-2 ${n.isCompetitor ? "border-red-400 bg-red-50" : ""}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{n.name}</span>
                {n.isCompetitor && <span className="rounded bg-red-600 px-2 text-xs text-white">{t.competitor}</span>}
                {newSince.has(n.name) && <span className="rounded bg-amber-400 px-2 text-xs">{t.newSince}</span>}
              </div>
              <p className="text-sm text-zinc-600">
                {n.category} · {n.address} · {n.opened}
                <Src url={n.sourceUrl} t={t} />
              </p>
              <p className="text-sm">{n.why}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={`📅 ${t.week}`}>
        {brief.thisWeek.length === 0 && <p className="text-zinc-500">{t.none}</p>}
        <ul className="space-y-2">
          {brief.thisWeek.map((w, i) => (
            <li key={i}>
              {w.kind === "closure" ? "🚧" : "🎉"} <span className="font-semibold">{w.title}</span>
              {w.when && <span className="text-sm text-zinc-500"> · {w.when}</span>}
              <p className="text-sm">
                {w.detail}
                <Src url={w.sourceUrl} t={t} />
              </p>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={`💰 ${t.money}`}>
        {brief.moneyAndRules.length === 0 && <p className="text-zinc-500">{t.none}</p>}
        <ul className="space-y-2">
          {brief.moneyAndRules.map((m, i) => (
            <li key={i}>
              {m.kind === "grant" ? "💵" : "📜"} <span className="font-semibold">{m.title}</span>
              {m.deadline && <span className="text-sm text-red-600"> · {m.deadline}</span>}
              <p className="text-sm">
                {m.detail}
                <Src url={m.sourceUrl} t={t} />
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
