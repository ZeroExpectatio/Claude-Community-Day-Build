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
  en: {
    tagline: "What changed around your shop this week, with proof.",
    tryOne: "Try a Miami shop:",
    address: "Shop address, city, ZIP",
    business: "What do you sell? (bakery, salon…)",
    scan: "Scan my block",
    scanning: "Scanning your block…",
    steps: ["📍 Finding your block", "🏛️ Reading Miami-Dade business records", "🔎 Searching events, road work, grants (Tavily)", "🧠 Claude is writing your brief"],
    actions: "Do this week",
    neighbors: "New neighbors",
    week: "This week on your street",
    money: "Money & rules",
    competitor: "Competitor",
    none: "Nothing new found.",
    newSince: "NEW since last scan",
    deadline: "Deadline",
    meta: (c: number, w: number, s: number) => `${c} county records · ${w} web sources · ${s}s`,
    footer: "Every line links to its source. Built with Claude + Tavily in Miami.",
  },
  es: {
    tagline: "Lo que cambió alrededor de tu negocio esta semana, con pruebas.",
    tryOne: "Prueba un negocio de Miami:",
    address: "Dirección del negocio, ciudad, ZIP",
    business: "¿Qué vendes? (panadería, salón…)",
    scan: "Escanear mi cuadra",
    scanning: "Escaneando tu cuadra…",
    steps: ["📍 Buscando tu cuadra", "🏛️ Leyendo los registros de negocios de Miami-Dade", "🔎 Buscando eventos, obras en la calle y subsidios (Tavily)", "🧠 Claude está escribiendo tu resumen"],
    actions: "Haz esto esta semana",
    neighbors: "Vecinos nuevos",
    week: "Esta semana en tu calle",
    money: "Dinero y reglas",
    competitor: "Competencia",
    none: "No encontramos nada nuevo.",
    newSince: "NUEVO desde el último escaneo",
    deadline: "Fecha límite",
    meta: (c: number, w: number, s: number) => `${c} registros del condado · ${w} fuentes web · ${s}s`,
    footer: "Cada línea tiene su fuente. Hecho con Claude + Tavily en Miami.",
  },
  ht: {
    tagline: "Sa k chanje bò kote biznis ou semèn sa a, ak prèv.",
    tryOne: "Eseye yon biznis nan Miami:",
    address: "Adrès biznis la, vil, ZIP",
    business: "Kisa ou vann? (boulanjri, salon…)",
    scan: "Eskane blòk mwen",
    scanning: "N ap eskane blòk ou…",
    steps: ["📍 N ap chèche blòk ou", "🏛️ N ap li dosye biznis Miami-Dade", "🔎 N ap chèche evènman, travay nan lari, sibvansyon (Tavily)", "🧠 Claude ap ekri rezime ou"],
    actions: "Fè sa semèn sa a",
    neighbors: "Nouvo vwazen",
    week: "Semèn sa a nan lari ou",
    money: "Lajan ak règleman",
    competitor: "Konkiran",
    none: "Nou pa jwenn anyen nouvo.",
    newSince: "NOUVO depi dènye fwa",
    deadline: "Dat limit",
    meta: (c: number, w: number, s: number) => `${c} dosye konte · ${w} sous sou entènèt · ${s}s`,
    footer: "Chak liy gen sous li. Fèt ak Claude + Tavily nan Miami.",
  },
};

type T = (typeof UI)[Lang];

export default function Home() {
  const [form, setForm] = useState<RadarRequest>({ address: "", businessType: "", lang: "es" });
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<{ res: RadarResponse; lang: Lang; address: string } | null>(null);
  const [newSince, setNewSince] = useState<Set<string>>(new Set());
  const t = UI[form.lang];
  // Labels on the brief follow the language the brief was written in.
  const tBrief = result ? UI[result.lang] : t;

  useEffect(() => {
    if (!loading) return;
    const tick = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(tick);
  }, [loading]);
  const step = Math.min(Math.floor(elapsed / 4), 3);

  async function scan(req: RadarRequest) {
    setForm(req);
    setElapsed(0);
    setLoading(true);
    setResult(null);
    let data: RadarResponse;
    try {
      const res = await fetch("/api/radar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
      data = (await res.json()) as RadarResponse;
      if (data.ok) {
        // "Monitor" lite: compare with the last scan of this address saved in the browser.
        const key = `radar:${req.address}`;
        const prev: string[] = JSON.parse(localStorage.getItem(key) ?? "null") ?? [];
        const names = data.brief.newNeighbors.map((n) => n.name);
        setNewSince(new Set(prev.length ? names.filter((n) => !prev.includes(n)) : []));
        localStorage.setItem(key, JSON.stringify(names));
      }
    } catch {
      data = { ok: false, error: "Network error. Is the dev server running?" };
    }
    setResult({ res: data, lang: req.lang, address: req.address });
    setLoading(false);
  }

  return (
    <div className="min-h-full bg-[#fbf6ee]">
      <main className="mx-auto w-full max-w-3xl px-4 pb-12 pt-6 text-stone-900 sm:pt-10">
        <header className="mb-5">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            ☕ Ventanita <span className="text-orange-600">Radar</span>
          </h1>
          <p className="mt-1 text-stone-600">{t.tagline}</p>
        </header>

        <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">{t.tryOne}</p>
          <div className="mb-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => scan(p)}
                disabled={loading}
                className="shrink-0 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-medium text-orange-900 transition hover:bg-orange-100 disabled:opacity-50"
              >
                {p.label}
              </button>
            ))}
          </div>
          <form
            className="grid gap-2 sm:grid-cols-[1.6fr_1.2fr_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              scan(form);
            }}
          >
            <input required placeholder={t.address} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-xl border border-stone-300 px-3 py-3 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200" />
            <input required placeholder={t.business} value={form.businessType} onChange={(e) => setForm({ ...form, businessType: e.target.value })} className="rounded-xl border border-stone-300 px-3 py-3 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200" />
            <div className="flex rounded-xl border border-stone-300 p-1" role="radiogroup" aria-label="Language">
              {(["en", "es", "ht"] as Lang[]).map((l) => (
                <button
                  type="button"
                  key={l}
                  role="radio"
                  aria-checked={form.lang === l}
                  onClick={() => setForm({ ...form, lang: l })}
                  className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${form.lang === l ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"}`}
                >
                  {l === "en" ? "English" : l === "es" ? "Español" : "Kreyòl"}
                </button>
              ))}
            </div>
            <button disabled={loading} className="rounded-xl bg-orange-600 px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:opacity-50 sm:col-span-3">
              {loading ? t.scanning : `📡 ${t.scan}`}
            </button>
          </form>
        </section>

        {loading && (
          <section className="mt-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm" aria-live="polite">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-semibold">{t.scanning}</p>
              <span className="font-mono text-sm text-stone-500">{elapsed}s</span>
            </div>
            <ul className="space-y-2 text-sm">
              {t.steps.map((s, i) => (
                <li key={s} className={`flex gap-2 ${i <= step ? "text-stone-900" : "text-stone-400"}`}>
                  <span className="w-5">{i < step ? "✅" : i === step ? <span className="inline-block animate-pulse">⏳</span> : "▫️"}</span>
                  {s}
                </li>
              ))}
            </ul>
          </section>
        )}

        {result && !result.res.ok && <p className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">⚠️ {result.res.error}</p>}

        {result?.res.ok && <BriefView brief={result.res.brief} meta={result.res.meta} t={tBrief} newSince={newSince} address={result.address} />}

        <footer className="mt-10 text-center text-xs text-stone-500">{t.footer}</footer>
      </main>
    </div>
  );
}

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function Src({ url }: { url: string }) {
  const h = host(url);
  if (!h) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="ml-1 inline-flex items-center gap-0.5 whitespace-nowrap rounded-md bg-sky-50 px-1.5 py-0.5 align-middle text-xs font-medium text-sky-700 hover:bg-sky-100 hover:underline">
      🔗 {h}
    </a>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Empty({ t }: { t: T }) {
  return <p className="text-sm text-stone-500">{t.none}</p>;
}

function BriefView({ brief, meta, t, newSince, address }: { brief: Brief; meta: Extract<RadarResponse, { ok: true }>["meta"]; t: T; newSince: Set<string>; address: string }) {
  return (
    <div className="mt-5 space-y-4">
      <div className="rounded-3xl bg-stone-900 p-5 text-white shadow-md">
        <p className="text-xs font-medium uppercase tracking-wide text-orange-300">📍 {address}</p>
        <p className="mt-2 text-xl font-bold leading-snug">{brief.headline}</p>
        <p className="mt-2 text-xs text-stone-400">{t.meta(meta.countyRecords, meta.webSources, meta.seconds)}</p>
      </div>

      <Card title={`✅ ${t.actions}`}>
        <ol className="space-y-3">
          {brief.actions.map((a, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-600 text-sm font-bold text-white">{i + 1}</span>
              <p className="pt-0.5">
                {a.text}
                <Src url={a.sourceUrl} />
              </p>
            </li>
          ))}
        </ol>
      </Card>

      <Card title={`🆕 ${t.neighbors}`}>
        {brief.newNeighbors.length === 0 && <Empty t={t} />}
        <ul className="space-y-2">
          {brief.newNeighbors.map((n, i) => (
            <li key={i} className={`rounded-2xl border p-3 ${n.isCompetitor ? "border-red-300 bg-red-50" : "border-stone-200"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{n.name}</span>
                {n.isCompetitor && <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">{t.competitor}</span>}
                {newSince.has(n.name) && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-semibold">{t.newSince}</span>}
              </div>
              <p className="mt-1 text-sm text-stone-600">
                {n.category} · {n.address} · {n.opened}
              </p>
              <p className="mt-1 text-sm">
                {n.why}
                <Src url={n.sourceUrl} />
              </p>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={`📅 ${t.week}`}>
        {brief.thisWeek.length === 0 && <Empty t={t} />}
        <ul className="space-y-3">
          {brief.thisWeek.map((w, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-xl leading-6">{w.kind === "closure" ? "🚧" : w.kind === "event" ? "🎉" : "📌"}</span>
              <div>
                <span className="font-semibold">{w.title}</span>
                {w.when && <span className="text-sm text-stone-500"> · {w.when}</span>}
                <p className="text-sm text-stone-700">
                  {w.detail}
                  <Src url={w.sourceUrl} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={`💰 ${t.money}`}>
        {brief.moneyAndRules.length === 0 && <Empty t={t} />}
        <ul className="space-y-3">
          {brief.moneyAndRules.map((m, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-xl leading-6">{m.kind === "grant" ? "💵" : m.kind === "rule" ? "📜" : "📌"}</span>
              <div>
                <span className="font-semibold">{m.title}</span>
                {m.deadline && (
                  <span className="ml-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                    {t.deadline}: {m.deadline}
                  </span>
                )}
                <p className="text-sm text-stone-700">
                  {m.detail}
                  <Src url={m.sourceUrl} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
