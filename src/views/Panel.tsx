import { useMemo, useState, type ReactNode } from "react";
import { PROFESSIONALS, pad3, proById } from "../lib/data";
import {
  callNext,
  computeStats,
  finishTicket,
  fmtClock,
  fmtDuration,
  fullName,
  lastDoneOf,
  missTicket,
  recall,
  relTime,
  resetDay,
  servingOf,
  useQueue,
  waitingOf,
  type Ticket,
} from "../lib/store";
import {
  ArrowLeft,
  BellIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  PeopleIcon,
  RedoIcon,
  RoleIcon,
  XIcon,
} from "../components/icons";
import { Dots, StatusBadge, useNow } from "../components/ui";

type Tab = "cola" | "stats";

export default function Panel({ back }: { back: () => void }) {
  const state = useQueue();
  const [active, setActive] = useState<string | null>(null);

  if (!active) return <ProSelect back={back} onPick={setActive} />;
  return <Dashboard proId={active} back={back} onLogout={() => setActive(null)} queueState={state} />;
}

/* ============ selección de profesional ============ */

function ProSelect({ back, onPick }: { back: () => void; onPick: (id: string) => void }) {
  const state = useQueue();
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="flex items-center justify-between gap-4 px-6 lg:px-10 py-4 border-b border-pine-100 bg-white/60">
        <div className="flex items-center gap-4">
          <button
            onClick={back}
            className="grid place-items-center w-12 h-12 rounded-lg border border-pine-200 bg-white text-pine-700 hover:bg-pine-50 active:scale-95 transition-all"
            aria-label="Volver"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <p className="font-display font-bold text-xl text-pine-900">Panel del profesional</p>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-pine-400">Equipo de Desarrollo Social</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 lg:px-10 py-8">
        <h1 className="anim-rise font-display font-extrabold text-3xl lg:text-4xl text-pine-900">
          ¿Quién atiende hoy?
        </h1>
        <p className="anim-rise mt-1 text-pine-500" style={{ animationDelay: "0.06s" }}>
          Seleccione su cargo para abrir su cola de atención.
        </p>

        <div className="stagger mt-8 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 lg:gap-4">
          {PROFESSIONALS.map((p) => {
            const waiting = waitingOf(state, p.id).length;
            const serving = servingOf(state, p.id);
            const done = state.tickets.filter((t) => t.pro === p.id && t.status === "done").length;
            return (
              <button
                key={p.id}
                onClick={() => onPick(p.id)}
                className="group text-left rounded-xl border border-pine-100 bg-white p-4 lg:p-5 shadow-[0_8px_24px_-18px_rgba(7,31,25,0.5)] transition-all duration-300 hover:-translate-y-1.5 hover:border-sun-400 hover:shadow-[0_18px_36px_-16px_rgba(7,31,25,0.4)] active:scale-[0.97] flex flex-col min-h-[190px]"
              >
                <span className="flex items-start justify-between">
                  <span className="w-12 h-12 rounded-lg bg-pine-100 text-pine-700 grid place-items-center transition-all duration-300 group-hover:bg-sun-500 group-hover:text-pine-950 group-hover:scale-110 group-hover:-rotate-6">
                    <RoleIcon icon={p.icon} className="w-7 h-7" />
                  </span>
                  {serving && (
                    <span className="text-[11px] font-bold rounded-full bg-pine-700 text-paper px-2.5 py-1">
                      atendiendo N° {pad3(serving.n)}
                    </span>
                  )}
                </span>
                <span className="mt-3 font-display font-bold text-lg leading-tight text-pine-900">{p.rol}</span>
                <span className="mt-0.5 text-sm text-pine-500">{p.nombre}</span>
                <span className="mt-auto pt-3 flex items-center gap-2 text-sm">
                  <span className={`tnum font-bold rounded-full px-2.5 py-0.5 border ${waiting > 0 ? "bg-sun-100 text-sun-700 border-sun-300" : "bg-pine-50 text-pine-500 border-pine-200"}`}>
                    {waiting} en espera
                  </span>
                  <span className="tnum text-pine-400 font-semibold">{done} atendidos</span>
                </span>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

/* ============ tablero del profesional ============ */

function Dashboard({
  proId,
  back,
  onLogout,
  queueState: state,
}: {
  proId: string;
  back: () => void;
  onLogout: () => void;
  queueState: ReturnType<typeof useQueue>;
}) {
  const pro = proById(proId);
  const [tab, setTab] = useState<Tab>("cola");
  const [notice, setNotice] = useState<string | null>(null);
  const now = useNow(10000);

  const waiting = waitingOf(state, proId);
  const serving = servingOf(state, proId);
  const lastDone = lastDoneOf(state, proId);
  const stats = useMemo(() => computeStats(state), [state]);
  const mine = stats.perPro.find((s) => s.pro === proId)!;
  const history = useMemo(
    () => state.tickets.filter((t) => t.pro === proId).sort((a, b) => b.created - a.created),
    [state]
  );

  function flashNotice(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  }

  function doCall() {
    const t = callNext(proId);
    if (t) flashNotice(`Llamando al N° ${pad3(t.n)} — ${fullName(t)}`);
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* barra superior */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 px-4 lg:px-8 py-3 border-b border-pine-100 bg-white/85 backdrop-blur">
        <button
          onClick={back}
          className="grid place-items-center w-11 h-11 rounded-lg border border-pine-200 bg-white text-pine-700 hover:bg-pine-50 active:scale-95 transition-all"
          aria-label="Volver al inicio"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-lg bg-pine-700 text-sun-300 grid place-items-center">
            <RoleIcon icon={pro.icon} className="w-6 h-6" />
          </span>
          <div className="leading-tight">
            <p className="font-display font-bold text-lg text-pine-900">{pro.rol}</p>
            <p className="text-xs text-pine-500 font-medium">{pro.nombre} · {pro.office}</p>
          </div>
        </div>

        <nav className="ml-auto flex items-center gap-1 rounded-lg bg-pine-100 p-1">
          {(
            [
              { id: "cola", label: "Cola de atención", icon: <PeopleIcon className="w-4 h-4" /> },
              { id: "stats", label: "Estadísticas", icon: <ChartIcon className="w-4 h-4" /> },
            ] as { id: Tab; label: string; icon: ReactNode }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-bold transition-all ${
                tab === t.id ? "bg-pine-700 text-paper shadow" : "text-pine-600 hover:bg-pine-200/60"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </nav>

        <button
          onClick={onLogout}
          className="rounded-lg border border-pine-200 bg-white px-4 py-2.5 text-sm font-bold text-pine-600 hover:bg-pine-50 active:scale-95 transition-all"
        >
          Cerrar sesión
        </button>
      </header>

      {/* aviso flotante */}
      {notice && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 anim-pop">
          <p className="rounded-full bg-pine-950 text-paper px-5 py-2.5 text-sm font-bold shadow-xl border border-pine-700">
            {notice}
          </p>
        </div>
      )}

      {tab === "cola" ? (
        <main className="max-w-6xl mx-auto px-4 lg:px-8 py-6 grid lg:grid-cols-[1.25fr_1fr] gap-6 items-start">
          {/* ---- ahora atendiendo ---- */}
          <section className="anim-rise">
            {serving ? (
              <ServingCard
                ticket={serving}
                onFinish={() => {
                  finishTicket(serving.id);
                  flashNotice(`N° ${pad3(serving.n)} registrado como atendido`);
                }}
                onMiss={() => {
                  missTicket(serving.id);
                  flashNotice(`N° ${pad3(serving.n)} marcado como no asistió`);
                }}
                onRecall={() => {
                  recall(serving.id);
                  flashNotice(`Volviendo a llamar al N° ${pad3(serving.n)} en pantalla de sala`);
                }}
                now={now}
              />
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-pine-200 bg-white/70 p-10 text-center">
                <span className="mx-auto w-20 h-20 rounded-full bg-pine-100 text-pine-500 grid place-items-center">
                  <BellIcon className="w-10 h-10" />
                </span>
                <h2 className="mt-4 font-display font-extrabold text-2xl text-pine-900">
                  {waiting.length > 0 ? `Hay ${waiting.length} ${waiting.length === 1 ? "persona" : "personas"} en su cola` : "Sin personas en espera"}
                </h2>
                <p className="mt-1 text-pine-500">
                  {waiting.length > 0
                    ? "Llame al siguiente número cuando esté disponible."
                    : "Cuando alguien tome número con usted, aparecerá aquí al instante."}
                </p>
                <button
                  onClick={doCall}
                  disabled={waiting.length === 0}
                  className="mt-6 inline-flex items-center gap-3 rounded-xl bg-sun-500 hover:bg-sun-400 disabled:opacity-40 disabled:cursor-not-allowed text-pine-950 font-display font-bold text-xl px-8 py-4 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
                >
                  <BellIcon className="w-6 h-6" /> Llamar siguiente
                </button>
              </div>
            )}

            {/* mini métricas del día */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: "Atendidos hoy", value: String(mine.served), cls: "text-pine-700" },
                { label: "En espera", value: String(mine.waiting), cls: "text-sun-600" },
                {
                  label: "Prom. atención",
                  value: mine.avgServeMin !== null ? `${Math.max(1, Math.round(mine.avgServeMin))} min` : "—",
                  cls: "text-pine-700",
                },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-pine-100 bg-white p-4">
                  <p className={`tnum font-display font-extrabold text-3xl ${m.cls}`}>{m.value}</p>
                  <p className="text-xs font-semibold text-pine-400 mt-0.5">{m.label}</p>
                </div>
              ))}
            </div>
            {lastDone && (
              <p className="mt-3 text-sm text-pine-400">
                Última atención: <strong className="text-pine-600">N° {pad3(lastDone.n)}</strong> · {fullName(lastDone)} · terminó {fmtClock(lastDone.finished ?? lastDone.created)} hrs
              </p>
            )}
          </section>

          {/* ---- cola pendiente ---- */}
          <section className="anim-rise" style={{ animationDelay: "0.08s" }}>
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-pine-900">Cola pendiente</h3>
              <span className="tnum text-sm font-bold text-sun-600 bg-sun-100 border border-sun-300 rounded-full px-3 py-1">
                {waiting.length} {waiting.length === 1 ? "persona" : "personas"}
              </span>
            </div>

            {waiting.length === 0 ? (
              <p className="mt-4 rounded-xl border border-pine-100 bg-white p-6 text-sm text-pine-400 italic">
                La cola está vacía. Los números tomados en el tótem aparecerán aquí en tiempo real.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {waiting.map((t, i) => (
                  <li
                    key={t.id}
                    className={`flex items-center gap-4 rounded-xl border bg-white p-3.5 transition-all hover:border-pine-300 ${i === 0 ? "border-sun-400 shadow-[0_8px_24px_-14px_rgba(209,135,31,0.7)]" : "border-pine-100"}`}
                  >
                    <span className={`tnum font-display font-extrabold text-2xl w-20 text-center rounded-lg py-1.5 ${i === 0 ? "bg-sun-500 text-pine-950" : "bg-pine-50 text-pine-700"}`}>
                      {pad3(t.n)}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-bold text-pine-900 truncate">{fullName(t)}</span>
                      <span className="flex items-center gap-1.5 text-xs text-pine-400 font-medium">
                        <ClockIcon className="w-3.5 h-3.5" /> llegó {fmtClock(t.created)} · {relTime(t.created, now)}
                      </span>
                    </span>
                    {i === 0 && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sun-600 bg-sun-100 border border-sun-300 rounded-full px-2.5 py-1 anim-blink">
                        siguiente
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {serving && (
              <button
                onClick={doCall}
                disabled
                className="mt-4 w-full rounded-xl border border-pine-200 bg-pine-50 px-6 py-3.5 font-bold text-pine-400 cursor-not-allowed text-sm"
              >
                Termine la atención actual para llamar al siguiente
              </button>
            )}
          </section>

          {/* historial breve */}
          <section className="lg:col-span-2 anim-rise" style={{ animationDelay: "0.14s" }}>
            <h3 className="font-display font-bold text-xl text-pine-900">Su registro del día</h3>
            <HistoryTable rows={history} now={now} />
          </section>
        </main>
      ) : (
        <StatsView stats={stats} state={state} now={now} />
      )}
    </div>
  );
}

/* ============ tarjeta de atención en curso ============ */

function ServingCard({
  ticket,
  onFinish,
  onMiss,
  onRecall,
  now,
}: {
  ticket: Ticket;
  onFinish: () => void;
  onMiss: () => void;
  onRecall: () => void;
  now: number;
}) {
  return (
    <div className="anim-ring relative rounded-2xl bg-pine-950 text-paper overflow-hidden">
      <Dots className="absolute right-0 top-0 h-40 w-48 text-pine-700" />
      <div className="relative p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-sun-400 text-sm font-bold tracking-[0.2em] uppercase">
              <span className="w-2 h-2 rounded-full bg-sun-400 anim-blink" /> Atendiendo ahora
            </p>
            <p className="tnum font-display font-extrabold text-[6.5rem] leading-none text-sun-400 mt-2">
              {pad3(ticket.n)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-display font-bold text-2xl text-paper">{fullName(ticket)}</p>
            <p className="mt-1 text-sm text-pine-200">
              llamó {ticket.called ? fmtClock(ticket.called) : "—"} · espera de{" "}
              {ticket.called ? fmtDuration(ticket.created, ticket.called) : "—"}
            </p>
            <p className="mt-2 text-sm text-pine-300">
              llegó {fmtClock(ticket.created)} · {ticket.called ? relTime(ticket.called, now) : ""} en atención
            </p>
          </div>
        </div>

        <div className="mt-7 grid sm:grid-cols-3 gap-3">
          <button
            onClick={onFinish}
            className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-pine-500 hover:bg-pine-400 text-paper font-display font-bold text-lg px-5 py-4 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
          >
            <CheckIcon className="w-5 h-5 text-sun-300" /> Finalizar atención
          </button>
          <button
            onClick={onRecall}
            className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-sun-500 hover:bg-sun-400 text-pine-950 font-display font-bold text-lg px-5 py-4 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
          >
            <RedoIcon className="w-5 h-5" /> Re-llamar en sala
          </button>
          <button
            onClick={onMiss}
            className="inline-flex items-center justify-center gap-2.5 rounded-xl border-2 border-clay-500/70 bg-clay-500/10 hover:bg-clay-500 text-clay-100 hover:text-paper font-display font-bold text-lg px-5 py-4 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
          >
            <XIcon className="w-5 h-5" /> No se presentó
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ estadísticas ============ */

function StatsView({
  stats,
  state,
  now,
}: {
  stats: ReturnType<typeof computeStats>;
  state: ReturnType<typeof useQueue>;
  now: number;
}) {
  const maxServed = Math.max(1, ...stats.perPro.map((s) => s.served));
  const [armed, setArmed] = useState(false);

  /* confirmación en dos pasos, sin diálogos del navegador */
  function handleReset() {
    if (!armed) {
      setArmed(true);
      window.setTimeout(() => setArmed(false), 3500);
      return;
    }
    setArmed(false);
    resetDay();
  }

  return (
    <main className="max-w-6xl mx-auto px-4 lg:px-8 py-6">
      {/* KPIs */}
      <div className="stagger grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {[
          { label: "Personas atendidas hoy", value: String(stats.totalServed), sub: "toda la dirección", accent: "text-pine-700" },
          { label: "En espera ahora", value: String(stats.totalWaiting), sub: `${stats.totalServing} en atención`, accent: "text-sun-600" },
          { label: "Tiempo promedio de atención", value: stats.avgServeMin !== null ? `${Math.max(1, Math.round(stats.avgServeMin))} min` : "—", sub: "por persona", accent: "text-pine-700" },
          { label: "No asistieron", value: String(stats.totalMissed), sub: "llamados sin respuesta", accent: "text-clay-600" },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-pine-100 bg-white p-5 shadow-[0_8px_24px_-20px_rgba(7,31,25,0.5)]">
            <p className={`tnum font-display font-extrabold text-4xl ${k.accent}`}>{k.value}</p>
            <p className="mt-1 text-sm font-bold text-pine-800 leading-tight">{k.label}</p>
            <p className="text-xs text-pine-400 mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* barras por profesional */}
      <section className="anim-rise mt-6 rounded-2xl border border-pine-100 bg-white p-5 lg:p-6" style={{ animationDelay: "0.1s" }}>
        <div className="flex items-baseline justify-between flex-wrap gap-2">
          <h3 className="font-display font-bold text-xl text-pine-900">Atenciones por profesional</h3>
          <p className="text-xs text-pine-400 font-medium">en espera · atendidos · no asistieron</p>
        </div>
        <div className="mt-5 space-y-3">
          {stats.perPro.map((s) => {
            const p = proById(s.pro);
            return (
              <div key={s.pro} className="grid grid-cols-[minmax(120px,190px)_1fr_auto] items-center gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-md bg-pine-100 text-pine-700 grid place-items-center shrink-0">
                    <RoleIcon icon={p.icon} className="w-4.5 h-4.5" strokeWidth={1.9} />
                  </span>
                  <span className="text-sm font-bold text-pine-800 truncate">{p.rol}</span>
                </div>
                <div className="h-7 rounded-md bg-pine-50 overflow-hidden relative">
                  <div
                    className="h-full rounded-md bg-pine-600 flex items-center justify-end pr-2 transition-all duration-700 ease-out"
                    style={{ width: s.served ? `${Math.max(9, (s.served / maxServed) * 100)}%` : "0%" }}
                  >
                    {s.served > 0 && (
                      <span className="tnum text-[11px] font-extrabold text-sun-300">{s.served}</span>
                    )}
                  </div>
                </div>
                <div className="tnum flex items-center gap-2 text-xs font-bold whitespace-nowrap">
                  <span className="text-sun-600" title="En espera">{s.waiting} esp.</span>
                  <span className="text-pine-600" title="Atendidos">{s.served} aten.</span>
                  {s.missed > 0 && <span className="text-clay-600" title="No asistieron">{s.missed} n/a</span>}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* historial completo */}
      <section className="anim-rise mt-6 rounded-2xl border border-pine-100 bg-white p-5 lg:p-6" style={{ animationDelay: "0.16s" }}>
        <div className="flex items-baseline justify-between flex-wrap gap-2">
          <h3 className="font-display font-bold text-xl text-pine-900">Registro del día · todas las oficinas</h3>
          <button
            onClick={handleReset}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold transition-all active:scale-95 ${
              armed
                ? "bg-clay-500 border-clay-500 text-paper anim-blink"
                : "border-clay-500/50 text-clay-600 hover:bg-clay-500 hover:text-paper"
            }`}
          >
            <RedoIcon className="w-3.5 h-3.5" />
            {armed ? "¿Confirmar reinicio? Se borrará todo" : "Reiniciar día (demo)"}
          </button>
        </div>
        <HistoryTable
          rows={state.tickets.slice().sort((a, b) => b.created - a.created)}
          now={now}
          showPro
        />
      </section>
    </main>
  );
}

/* ============ tabla de historial ============ */

function HistoryTable({
  rows,
  now,
  showPro = false,
}: {
  rows: Ticket[];
  now: number;
  showPro?: boolean;
}) {
  if (rows.length === 0) {
    return (
      <p className="mt-4 rounded-xl border border-pine-100 bg-paper p-6 text-sm text-pine-400 italic">
        Aún no hay movimientos registrados hoy.
      </p>
    );
  }
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-[0.14em] text-pine-400 font-bold border-b border-pine-100">
            <th className="py-2.5 pr-3">N°</th>
            <th className="py-2.5 pr-3">Persona</th>
            {showPro && <th className="py-2.5 pr-3">Profesional</th>}
            <th className="py-2.5 pr-3">Llegó</th>
            <th className="py-2.5 pr-3">Estado</th>
            <th className="py-2.5 pr-3">Duración</th>
            <th className="py-2.5">Espera</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 30).map((t) => {
            const dur =
              t.status === "serving" && t.called
                ? `en curso · ${fmtDuration(t.called, now)}`
                : t.called && t.finished
                ? fmtDuration(t.called, t.finished)
                : t.status === "waiting"
                ? `esperando · ${fmtDuration(t.created, now)}`
                : "—";
            const wait = t.called ? fmtDuration(t.created, t.called) : t.status === "waiting" ? fmtDuration(t.created, now) : "—";
            return (
              <tr key={t.id} className="border-b border-pine-50 hover:bg-pine-50/60 transition-colors">
                <td className="tnum py-2.5 pr-3 font-display font-extrabold text-pine-900">{pad3(t.n)}</td>
                <td className="py-2.5 pr-3 font-semibold text-pine-800">{fullName(t)}</td>
                {showPro && <td className="py-2.5 pr-3 text-pine-500">{proById(t.pro).rol}</td>}
                <td className="tnum py-2.5 pr-3 text-pine-500">{fmtClock(t.created)}</td>
                <td className="py-2.5 pr-3"><StatusBadge status={t.status} /></td>
                <td className="tnum py-2.5 pr-3 text-pine-600 font-semibold">{dur}</td>
                <td className="tnum py-2.5 text-pine-600">{wait}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
