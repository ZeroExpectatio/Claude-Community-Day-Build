"use client";
// Person A. The one screen: form -> loading -> brief.
// Design rules: one accent (terracotta), borders before shadows, no decorative emoji,
// no pills on static metadata, visible labels on every input, verb-first buttons.
import { useEffect, useState } from "react";
import type { Brief, Lang, RadarRequest, RadarResponse } from "@/lib/types";

const PRESETS: (RadarRequest & { label: string; hood: string })[] = [
  { label: "Calle Ocho café", hood: "Little Havana", address: "1637 SW 8th St, Miami, FL 33135", businessType: "cafecito window / Cuban coffee shop", lang: "es", lat: 25.7656, lon: -80.2195 },
  { label: "Hialeah bakery", hood: "Hialeah", address: "1 W 49th St, Hialeah, FL 33012", businessType: "bakery", lang: "es", lat: 25.8576, lon: -80.2781 },
  { label: "Little Haiti salon", hood: "Little Haiti", address: "5900 NE 2nd Ave, Miami, FL 33137", businessType: "hair salon", lang: "ht", lat: 25.8297, lon: -80.1932 },
];

const LANG_NAMES: Record<Lang, string> = { en: "English", es: "Español", ht: "Kreyòl" };

const UI = {
  en: {
    tagline: "What changed around your shop this week, with a source for every line.",
    tryOne: "Try a Miami shop",
    addressLabel: "Shop address",
    addressHint: "1637 SW 8th St, Miami, FL 33135",
    businessLabel: "What you sell",
    businessHint: "Bakery, salon, cafecito…",
    langLabel: "Brief language",
    scan: "Scan my block",
    scanning: "Scanning your block",
    steps: ["Finding your block", "Reading Miami-Dade business records", "Searching events, road work and grants with Tavily", "Claude is writing your brief"],
    actions: "Do this week",
    neighbors: "New neighbors",
    week: "This week on your street",
    money: "Money and rules",
    competitor: "Competitor",
    none: "Nothing new here this week.",
    newSince: "New since last scan",
    deadline: "Deadline",
    source: "Source",
    road: "Road work",
    showAll: (n: number) => `Show all ${n}`,
    showFewer: "Show fewer",
    copyWa: "Copy for WhatsApp",
    copied: "Copied. Paste it in WhatsApp.",
    copyManual: "Your browser blocked copying. Select the text below and copy it.",
    retry: "Scan again",
    errorLead: "The scan didn't finish.",
    meta: (c: number, w: number, s: number) => `${c} county records · ${w} web sources · ${s}s`,
    footer: "Every line links to its source. Built with Claude and Tavily in Miami.",
  },
  es: {
    tagline: "Lo que cambió alrededor de tu negocio esta semana, con la fuente de cada dato.",
    tryOne: "Prueba un negocio de Miami",
    addressLabel: "Dirección del negocio",
    addressHint: "1637 SW 8th St, Miami, FL 33135",
    businessLabel: "Qué vendes",
    businessHint: "Panadería, salón, cafecito…",
    langLabel: "Idioma del resumen",
    scan: "Escanear mi cuadra",
    scanning: "Escaneando tu cuadra",
    steps: ["Buscando tu cuadra", "Leyendo los registros de negocios de Miami-Dade", "Buscando eventos, obras y subsidios con Tavily", "Claude está escribiendo tu resumen"],
    actions: "Haz esto esta semana",
    neighbors: "Vecinos nuevos",
    week: "Esta semana en tu calle",
    money: "Dinero y reglas",
    competitor: "Competencia",
    none: "No hay nada nuevo aquí esta semana.",
    newSince: "Nuevo desde el último escaneo",
    deadline: "Fecha límite",
    source: "Fuente",
    road: "Obras",
    showAll: (n: number) => `Ver los ${n}`,
    showFewer: "Ver menos",
    copyWa: "Copiar para WhatsApp",
    copied: "Copiado. Pégalo en WhatsApp.",
    copyManual: "Tu navegador bloqueó la copia. Selecciona el texto de abajo y cópialo.",
    retry: "Escanear de nuevo",
    errorLead: "El escaneo no terminó.",
    meta: (c: number, w: number, s: number) => `${c} registros del condado · ${w} fuentes web · ${s}s`,
    footer: "Cada línea tiene su fuente. Hecho con Claude y Tavily en Miami.",
  },
  ht: {
    tagline: "Sa k chanje bò kote biznis ou semèn sa a, ak sous pou chak liy.",
    tryOne: "Eseye yon biznis nan Miami",
    addressLabel: "Adrès biznis la",
    addressHint: "1637 SW 8th St, Miami, FL 33135",
    businessLabel: "Kisa ou vann",
    businessHint: "Boulanjri, salon, kafe…",
    langLabel: "Lang rezime a",
    scan: "Eskane blòk mwen",
    scanning: "N ap eskane blòk ou",
    steps: ["N ap chèche blòk ou", "N ap li dosye biznis Miami-Dade", "N ap chèche evènman, travay nan lari ak sibvansyon ak Tavily", "Claude ap ekri rezime ou"],
    actions: "Fè sa semèn sa a",
    neighbors: "Nouvo vwazen",
    week: "Semèn sa a nan lari ou",
    money: "Lajan ak règleman",
    competitor: "Konkiran",
    none: "Pa gen anyen nouvo isit la semèn sa a.",
    newSince: "Nouvo depi dènye eskan",
    deadline: "Dat limit",
    source: "Sous",
    road: "Travay nan lari",
    showAll: (n: number) => `Wè tout ${n} yo`,
    showFewer: "Wè mwens",
    copyWa: "Kopye pou WhatsApp",
    copied: "Kopye. Kole l nan WhatsApp.",
    copyManual: "Navigatè w la bloke kopi a. Chwazi tèks ki anba a epi kopye l.",
    retry: "Eskane ankò",
    errorLead: "Eskan an pa fini.",
    meta: (c: number, w: number, s: number) => `${c} dosye konte · ${w} sous sou entènèt · ${s}s`,
    footer: "Chak liy gen sous li. Fèt ak Claude ak Tavily nan Miami.",
  },
};

type T = (typeof UI)[Lang];

const field =
  "w-full rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 text-base text-[var(--text)] placeholder:text-[var(--faint)] transition-colors duration-150 focus:border-[var(--accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30";

export default function Home() {
  const [form, setForm] = useState<RadarRequest>({ address: "", businessType: "", lang: "es" });
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<{ res: RadarResponse; lang: Lang; address: string; req: RadarRequest } | null>(null);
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
      data = { ok: false, error: "We couldn't reach the server. Check that the app is still running, then scan again." };
    }
    setResult({ res: data, lang: req.lang, address: req.address, req });
    setLoading(false);
  }

  return (
    <div className="min-h-full">
      <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-14">
        <header className="relative mb-8">
          <ThemeToggle />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Miami · Main Street</p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[var(--text)] sm:text-4xl">Ventanita Radar</h1>
          <p className="mt-2 max-w-prose text-base leading-relaxed text-[var(--text-2)]">{t.tagline}</p>
        </header>

        <section aria-labelledby="scan-title" className="rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <h2 id="scan-title" className="sr-only">
            {t.scan}
          </h2>

          <div className="border-b border-[var(--border)] p-4 sm:p-5">
            <p className="mb-2 text-sm font-medium text-[var(--text-2)]">{t.tryOne}</p>
            <ul className="grid gap-2 sm:grid-cols-3">
              {PRESETS.map((p) => (
                <li key={p.label}>
                  <button
                    type="button"
                    onClick={() => scan(p)}
                    disabled={loading}
                    className="group flex min-h-11 w-full flex-col items-start rounded-md border border-[var(--border)] px-3 py-2 text-left transition-colors duration-150 hover:border-[var(--accent)] hover:bg-[var(--accent-wash)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="text-sm font-medium text-[var(--text)]">{p.label}</span>
                    <span className="text-xs text-[var(--muted)]">
                      {p.hood} · {LANG_NAMES[p.lang]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <form
            className="grid gap-4 p-4 sm:p-5"
            onSubmit={(e) => {
              e.preventDefault();
              scan(form);
            }}
          >
            <div className="grid gap-4 sm:grid-cols-[1.5fr_1fr]">
              <div>
                <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-[var(--text-2)]">
                  {t.addressLabel}
                </label>
                <input id="address" required autoComplete="street-address" placeholder={t.addressHint} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={field} />
              </div>
              <div>
                <label htmlFor="business" className="mb-1.5 block text-sm font-medium text-[var(--text-2)]">
                  {t.businessLabel}
                </label>
                <input id="business" required placeholder={t.businessHint} value={form.businessType} onChange={(e) => setForm({ ...form, businessType: e.target.value })} className={field} />
              </div>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <fieldset>
                <legend className="mb-1.5 text-sm font-medium text-[var(--text-2)]">{t.langLabel}</legend>
                <div className="inline-flex rounded-md border border-[var(--border-strong)] p-0.5" role="radiogroup" aria-label={t.langLabel}>
                  {(["en", "es", "ht"] as Lang[]).map((l) => (
                    <button
                      type="button"
                      key={l}
                      role="radio"
                      aria-checked={form.lang === l}
                      onClick={() => setForm({ ...form, lang: l })}
                      className={`min-h-10 rounded-[5px] px-3.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${form.lang === l ? "bg-[var(--surface-3)] text-[var(--text)]" : "text-[var(--text-2)] hover:bg-[var(--surface-2)]"}`}
                    >
                      {LANG_NAMES[l]}
                    </button>
                  ))}
                </div>
              </fieldset>
              <button
                type="submit"
                disabled={loading}
                className="min-h-11 rounded-md bg-[var(--text)] px-6 text-base font-medium text-[var(--bg)] transition-colors duration-150 hover:bg-[var(--btn-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? `${t.scanning}…` : t.scan}
              </button>
            </div>
          </form>
        </section>

        {loading && <Progress t={t} step={step} elapsed={elapsed} />}

        {result && !result.res.ok && (
          <div role="alert" className="mt-6 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-wash)] p-4">
            <p className="font-medium text-[var(--danger)]">{UI[result.lang].errorLead}</p>
            <p className="mt-1 text-sm text-[var(--danger)]">{result.res.error}</p>
            <button
              type="button"
              onClick={() => scan(result.req)}
              className="mt-3 min-h-10 rounded-md border border-[var(--danger-border)] bg-transparent px-4 text-sm font-medium text-[var(--danger)] hover:bg-[var(--danger-wash)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              {UI[result.lang].retry}
            </button>
          </div>
        )}

        {result?.res.ok && <BriefView brief={result.res.brief} meta={result.res.meta} t={tBrief} newSince={newSince} address={result.address} />}

        <footer className="mt-12 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">{t.footer}</footer>
      </main>
    </div>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    // Apply the saved theme on load. Dark is the default set on <html> in layout.tsx.
    const saved = localStorage.getItem("radar:theme") === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = saved;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(saved);
  }, []);
  const next = theme === "dark" ? "light" : "dark";
  const label = next === "light" ? "Switch to light theme" : "Switch to dark theme";
  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.dataset.theme = next;
        localStorage.setItem("radar:theme", next);
        setTheme(next);
      }}
      aria-label={label}
      title={label}
      className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border)] text-[var(--muted)] transition-colors duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      {next === "light" ? (
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  );
}

function Progress({ t, step, elapsed }: { t: T; step: number; elapsed: number }) {
  return (
    <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5" aria-live="polite">
      <div className="mb-4 flex items-baseline justify-between">
        <p className="font-medium text-[var(--text)]">{t.scanning}</p>
        <span className="font-mono text-sm tabular-nums text-[var(--muted)]">{elapsed}s</span>
      </div>
      <ol className="space-y-3">
        {t.steps.map((s, i) => {
          const state = i < step ? "done" : i === step ? "active" : "todo";
          return (
            <li key={s} className="flex items-center gap-3 text-sm">
              <span
                aria-hidden
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${
                  state === "done" ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--bg)]" : state === "active" ? "border-[var(--accent)] text-[var(--accent)] motion-safe:animate-pulse" : "border-[var(--border-strong)] text-[var(--faint)]"
                }`}
              >
                {state === "done" ? "✓" : i + 1}
              </span>
              <span className={state === "todo" ? "text-[var(--faint)]" : "text-[var(--text)]"}>{s}</span>
            </li>
          );
        })}
      </ol>
      {/* Skeleton of the brief so the page doesn't jump when it lands. */}
      <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-5" aria-hidden>
        <div className="h-4 w-3/4 rounded bg-[var(--surface-2)] motion-safe:animate-pulse" />
        <div className="h-4 w-1/2 rounded bg-[var(--surface-2)] motion-safe:animate-pulse" />
      </div>
    </section>
  );
}

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function Src({ url, t }: { url: string; t: T }) {
  const h = host(url);
  if (!h) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--muted)] underline decoration-[var(--border-strong)] underline-offset-2 transition-colors duration-150 hover:text-[var(--accent)] hover:decoration-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      {t.source}: {h}
      <span aria-hidden>↗</span>
    </a>
  );
}

function Panel({ title, count, className = "", children }: { title: string; count: number; className?: string; children: React.ReactNode }) {
  return (
    <section className={`flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] ${className}`}>
      <header className="flex items-baseline justify-between px-4 pb-2 pt-4 sm:px-5">
        <h2 className="text-sm font-medium text-[var(--text)]">{title}</h2>
        <span className="text-xs tabular-nums text-[var(--muted)]">{count}</span>
      </header>
      {children}
    </section>
  );
}

function Stat({ label, value, tone }: { label: string; value: number | string; tone?: "accent" | "red" }) {
  const color = tone === "red" ? "text-[var(--danger)]" : tone === "accent" ? "text-[var(--accent)]" : "text-[var(--text)]";
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className={`mt-1 font-serif text-3xl tabular-nums ${color}`}>{value}</p>
    </div>
  );
}

function Empty({ t }: { t: T }) {
  return <p className="px-4 pb-4 text-sm text-[var(--muted)] sm:px-5">{t.none}</p>;
}

const row = "px-4 py-3.5 sm:px-5";

function BriefView({ brief, meta, t, newSince, address }: { brief: Brief; meta: Extract<RadarResponse, { ok: true }>["meta"]; t: T; newSince: Set<string>; address: string }) {
  const competitors = brief.newNeighbors.filter((n) => n.isCompetitor).length;
  const deadlines = brief.moneyAndRules.filter((m) => m.deadline).length;
  // Dashboard pattern: show the top few neighbors (competitors and new-since-last-scan first),
  // with an explicit "Show all" so a long list doesn't stretch the grid.
  const [showAll, setShowAll] = useState(false);
  const LIMIT = 3;
  const rank = (n: Brief["newNeighbors"][number]) => (n.isCompetitor ? 0 : 2) + (newSince.has(n.name) ? 0 : 1);
  const neighbors = [...brief.newNeighbors].sort((a, b) => rank(a) - rank(b));
  const visibleNeighbors = showAll ? neighbors : neighbors.slice(0, LIMIT);
  return (
    <div className="mt-10 space-y-4">
      <div className="flex flex-col gap-1 border-b border-[var(--border)] pb-5">
        <p className="text-xs text-[var(--muted)]">
          {address} · <span className="tabular-nums">{t.meta(meta.countyRecords, meta.webSources, meta.seconds)}</span>
        </p>
        <p className="max-w-3xl font-serif text-2xl leading-snug text-[var(--text)] sm:text-3xl">{brief.headline}</p>
        <CopyWhatsApp brief={brief} t={t} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={t.neighbors} value={brief.newNeighbors.length} />
        <Stat label={t.competitor} value={competitors} tone={competitors ? "red" : undefined} />
        <Stat label={t.week} value={brief.thisWeek.length} />
        <Stat label={t.deadline} value={deadlines} tone={deadlines ? "accent" : undefined} />
      </div>

      <Panel title={t.actions} count={brief.actions.length}>
        <ol className="grid gap-px border-t border-[var(--border)] bg-[var(--border)] md:grid-cols-3">
          {brief.actions.map((a, i) => (
            <li key={i} className="flex flex-col bg-[var(--surface)] px-4 py-4 sm:px-5">
              <span className="font-mono text-xs tabular-nums text-[var(--accent)]">0{i + 1}</span>
              <p className="mt-1.5 flex-1 text-[var(--text)]">{a.text}</p>
              <Src url={a.sourceUrl} t={t} />
            </li>
          ))}
        </ol>
      </Panel>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title={t.neighbors} count={brief.newNeighbors.length}>
          {brief.newNeighbors.length === 0 ? (
            <Empty t={t} />
          ) : (
            <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
              {visibleNeighbors.map((n, i) => (
                <li key={i} className={`${row} border-l-2 ${n.isCompetitor ? "border-l-[var(--danger)]" : "border-l-transparent"}`}>
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-medium text-[var(--text)]">{n.name}</span>
                    {n.isCompetitor && <span className="text-xs font-medium uppercase tracking-wide text-[var(--danger)]">{t.competitor}</span>}
                    {newSince.has(n.name) && <span className="text-xs font-medium uppercase tracking-wide text-[var(--accent)]">{t.newSince}</span>}
                  </div>
                  <p className="mt-0.5 text-sm text-[var(--muted)]">
                    {n.category} · {n.address} · {n.opened}
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-2)]">{n.why}</p>
                  <Src url={n.sourceUrl} t={t} />
                </li>
              ))}
            </ul>
          )}
          {neighbors.length > LIMIT && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              className="min-h-11 border-t border-[var(--border)] px-4 text-left text-sm font-medium text-[var(--accent)] transition-colors duration-150 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-5"
            >
              {showAll ? t.showFewer : t.showAll(neighbors.length)}
            </button>
          )}
        </Panel>

        <div className="flex flex-col gap-4 lg:sticky lg:top-4">
          <Panel title={t.week} count={brief.thisWeek.length}>
            {brief.thisWeek.length === 0 ? (
              <Empty t={t} />
            ) : (
              <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                {brief.thisWeek.map((w, i) => (
                  <li key={i} className={row}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="font-medium text-[var(--text)]">
                        {w.kind === "closure" && <span className="mr-1.5 text-xs font-medium uppercase tracking-wide text-[var(--warn)]">{t.road}</span>}
                        {w.title}
                      </span>
                      {w.when && <span className="text-sm tabular-nums text-[var(--muted)]">{w.when}</span>}
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-2)]">{w.detail}</p>
                    <Src url={w.sourceUrl} t={t} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title={t.money} count={brief.moneyAndRules.length}>
            {brief.moneyAndRules.length === 0 ? (
              <Empty t={t} />
            ) : (
              <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                {brief.moneyAndRules.map((m, i) => (
                  <li key={i} className={`${row} sm:grid sm:grid-cols-[1fr_auto] sm:gap-x-6`}>
                    <div>
                      <span className="font-medium text-[var(--text)]">{m.title}</span>
                      <p className="mt-1 text-sm text-[var(--text-2)]">{m.detail}</p>
                      <Src url={m.sourceUrl} t={t} />
                    </div>
                    {m.deadline && (
                      <p className="mt-2 text-sm sm:mt-0 sm:text-right">
                        <span className="block text-xs text-[var(--muted)]">{t.deadline}</span>
                        <span className="font-medium tabular-nums text-[var(--accent)]">{m.deadline}</span>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

// Copies the brief as short WhatsApp-ready text (WhatsApp bold = *text*).
function briefToWhatsApp(brief: Brief, t: T) {
  const lines = ["*Ventanita Radar*", brief.headline, "", `*${t.actions}*`];
  brief.actions.forEach((a, i) => lines.push(`${i + 1}. ${a.text}`));
  const rivals = brief.newNeighbors.filter((n) => n.isCompetitor);
  if (rivals.length) {
    lines.push("", `*${t.competitor}*`);
    rivals.forEach((n) => lines.push(`- ${n.name} (${n.address}, ${n.opened})`));
  }
  const links = [...new Set(brief.actions.map((a) => a.sourceUrl))];
  lines.push("", `${t.source}:`, ...links);
  return lines.join("\n");
}

function CopyWhatsApp({ brief, t }: { brief: Brief; t: T }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const text = briefToWhatsApp(brief, t);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      setTimeout(() => setState("idle"), 2500);
    } catch {
      // Clipboard blocked: show the text inline so it can be copied by hand (no browser dialog).
      setState("manual");
    }
  }
  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          {state === "copied" ? (
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="12" height="12" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
          {t.copyWa}
        </button>
        <span role="status" aria-live="polite" className="text-sm text-[var(--muted)]">
          {state === "copied" ? t.copied : ""}
        </span>
      </div>
      {state === "manual" && (
        <div className="mt-3">
          <label htmlFor="wa-text" className="mb-1.5 block text-sm text-[var(--muted)]">
            {t.copyManual}
          </label>
          <textarea
            id="wa-text"
            readOnly
            rows={8}
            value={text}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full max-w-3xl rounded-md border border-[var(--border-strong)] bg-[var(--surface)] p-3 font-mono text-sm text-[var(--text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30"
          />
        </div>
      )}
    </div>
  );
}
