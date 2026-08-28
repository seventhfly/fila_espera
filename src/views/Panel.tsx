import { useEffect, useRef, useState } from "react";
import type { Route } from "../App";
import { pad3, proFrom, type Professional } from "../lib/data";
import {
  notifyNewArrival,
  notifyStatus,
  notifyTest,
  requestNotifyPermission,
  type NotifySupport,
} from "../lib/notify";
import {
  callNext,
  computeStats,
  finishTicket,
  fmtClock,
  fmtDuration,
  fullName,
  missTicket,
  recall,
  relTime,
  resetDay,
  servingOf,
  usePros,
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
  TicketIcon,
  XIcon,
} from "../components/icons";
import { Dots, LiveClock, MuniWordmark, useNow } from "../components/ui";

type Tab = "cola" | "stats";

export default function Panel({ go }: { go: (r: Route) => void }) {
  const state = useQueue();
  const pros = usePros();
  const [who, setWho] = useState<string | null>(null);
  const pro = who ? pros.find((p) => p.id === who) ?? null : null;

  useEffect(() => {
    if (who && !pros.some((p) => p.id === who)) setWho(null);
  }, [pros, who]);

  return pro ? (
    <Workbench pro={pro} onChange={() => setWho(null)} go={go} />
  ) : (
    <RoleSelect pros={pros} state={state} pick={setWho} go={go} />
  );
}

/* ================= selección de puesto ================= */

function RoleSelect({
  pros,
  state,
  pick,
  go,
}: {
  pros: Professional[];
  state: ReturnType<typeof useQueue>;
  pick: (id: string) => void;
  go: (r: Route) => void;
}) {
  return (
    <div className="min-h-screen bg-paper flex flex-col relative overflow-x-hidden">
      <Dots className="absolute right-0 top-20 h-64 w-80 text-cielo-200/60" />
      <header className="relative z-10 flex items-center justify-between gap-4 px-6 lg:px-10 py-4 border-b border-cacao-100 bg-white/70 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => go("setup")}
            className="grid place-items-center w-12 h-12 rounded-lg border border-cacao-200 bg-white text-cacao-600 hover:bg-cielo-50 hover:border-cielo-400 active:scale-95 transition-all"
            aria-label="Cambiar pantalla"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <MuniWordmark />
        </div>
        <LiveClock />
      </header>

      <main className="relative z-10 flex-1 px-6 lg:px-10 py-8 max-w-6xl w-full mx-auto">
        <p className="anim-rise inline-flex items-center gap-2 text-cielo-600 font-semibold text-sm tracking-[0.2em] uppercase">
          <PeopleIcon className="w-5 h-5" /> Panel del profesional
        </p>
        <h1 className="anim-rise font-display font-extrabold text-4xl text-cacao-800 mt-2" style={{ animationDelay: "0.06s" }}>
          ¿Quién atiende hoy?
        </h1>
        <p className="anim-rise mt-2 text-cacao-400" style={{ animationDelay: "0.1s" }}>
          Seleccione su puesto para ver su cola y sus estadísticas del día.
        </p>

        <div className="stagger mt-8 grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {pros.map((p) => {
            const waiting = waitingOf(state, p.id).length;
            const serving = servingOf(state, p.id);
            return (
              <button
                key={p.id}
                onClick={() => pick(p.id)}
                className="group flex items-center gap-4 rounded-xl border border-cacao-100 bg-white p-4 text-left shadow-[0_8px_24px_-18px_rgba(24,15,9,0.5)] transition-all duration-300 hover:-translate-y-1 hover:border-cielo-400 hover:shadow-[0_18px_36px_-16px_rgba(33,120,191,0.35)] active:scale-[0.98]"
              >
                <span className="w-14 h-14 rounded-lg bg-cielo-800 text-durazno-200 grid place-items-center shrink-0 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                  <RoleIcon icon={p.icon} className="w-8 h-8" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-bold text-lg leading-tight text-cacao-800 truncate">{p.rol}</span>
                  <span className="block text-sm text-cacao-400 truncate">{p.nombre}</span>
                  <span className="mt-1 flex items-center gap-2 text-xs font-semibold">
                    <span className={`tnum rounded-full px-2 py-0.5 border ${waiting ? "bg-naranja-100 text-naranja-700 border-naranja-300" : "bg-cielo-50 text-cielo-700 border-cielo-200"}`}>
                      {waiting} en espera
                    </span>
                    {serving && (
                      <span className="tnum rounded-full px-2 py-0.5 bg-exito-100 text-exito-600 border border-exito-500/40">
                        N° {pad3(serving.n)}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {pros.length === 0 && (
          <div className="mt-8 rounded-xl border-2 border-dashed border-cacao-200 bg-white p-8 text-center text-cacao-400">
            No hay profesionales cargados. Agréguelos desde Administración.
          </div>
        )}
      </main>
    </div>
  );
}

/* ================= mesa de trabajo ================= */

function Workbench({ pro, onChange, go }: { pro: Professional; onChange: () => void; go: (r: Route) => void }) {
  const state = useQueue();
  const pros = usePros();
  const stats = computeStats(state, pros);
  const my = stats.perPro.find((s) => s.pro === pro.id) ?? null;
  const [tab, setTab] = useState<Tab>("cola");
  const [resetArmed, setResetArmed] = useState(false);
  const now = useNow(15000);

  const waiting = waitingOf(state, pro.id);
  const serving = servingOf(state, pro.id);

  useEffect(() => {
    if (!resetArmed) return;
    const id = setTimeout(() => setResetArmed(false), 4000);
    return () => clearTimeout(id);
  }, [resetArmed]);

  /* ===== avisos de nueva persona en la fila ===== */
  const [perm, setPerm] = useState<NotifySupport>(() => notifyStatus());
  const [toasts, setToasts] = useState<{ id: string; n: number; name: string }[]>([]);
  const knownRef = useRef<Set<string>>(new Set());

  /* al elegir puesto, marcar como conocidas las personas ya en espera */
  useEffect(() => {
    knownRef.current = new Set(waitingOf(state, pro.id).map((t) => t.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pro.id]);

  /* detectar llegadas nuevas y avisar (pop-up del navegador + aviso interno) */
  useEffect(() => {
    const current = waitingOf(state, pro.id);
    const fresh = current.filter((t) => !knownRef.current.has(t.id));
    if (!fresh.length) return;
    current.forEach((t) => knownRef.current.add(t.id));
    fresh.forEach((t) => {
      notifyNewArrival(t.n, `${t.name} ${t.last}`, pro.rol);
      const tid = `${t.id}-${Date.now()}`;
      setToasts((ts) => [...ts.slice(-2), { id: tid, n: t.n, name: `${t.name} ${t.last}` }]);
      setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== tid)), 6500);
    });
  }, [state, pro]);

  const dayLog = state.tickets
    .filter((t) => t.pro === pro.id && t.status !== "waiting")
    .sort((a, b) => (b.finished ?? b.called ?? 0) - (a.finished ?? a.called ?? 0));

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      {/* encabezado */}
      <header className="bg-cielo-800 text-paper">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <MuniWordmark light />
          </div>
          <div className="flex items-center gap-2">
            {/* avisos del navegador */}
            {perm === "granted" ? (
              <button
                onClick={() => notifyTest()}
                title="Los avisos están activos — clic para probar"
                className="relative inline-flex items-center gap-2 rounded-lg bg-exito-500 hover:bg-exito-600 text-white px-3.5 py-2 text-sm font-bold transition-all active:scale-95"
              >
                <BellIcon className="w-4 h-4" />
                Avisos activos
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-naranja-500 border-2 border-cielo-800 anim-blink" />
              </button>
            ) : perm === "default" ? (
              <button
                onClick={async () => setPerm(await requestNotifyPermission())}
                title="Reciba un pop-up del navegador cada vez que una persona tome número en su fila"
                className="inline-flex items-center gap-2 rounded-lg bg-naranja-500 hover:bg-naranja-400 text-cacao-950 px-3.5 py-2 text-sm font-bold transition-all active:scale-95 anim-ring"
              >
                <BellIcon className="w-4 h-4" />
                Activar avisos de llegada
              </button>
            ) : perm === "denied" ? (
              <span
                title="El navegador bloqueó las notificaciones. Permítalas en el candado de la barra de direcciones."
                className="inline-flex items-center gap-2 rounded-lg border border-cielo-600 text-cielo-300 px-3.5 py-2 text-sm font-semibold cursor-help"
              >
                <BellIcon className="w-4 h-4 opacity-60" />
                Avisos bloqueados
              </span>
            ) : null}
            <button
              onClick={onChange}
              className="rounded-lg border border-cielo-600 text-cielo-200 hover:bg-cielo-700 hover:text-paper px-3.5 py-2 text-sm font-semibold transition-all active:scale-95"
            >
              Cambiar puesto
            </button>
            <button
              onClick={() => go("setup")}
              className="rounded-lg border border-cielo-600 text-cielo-200 hover:bg-cielo-700 hover:text-paper px-3.5 py-2 text-sm font-semibold transition-all active:scale-95"
            >
              Pantalla
            </button>
            <button
              onClick={() => {
                if (!resetArmed) {
                  setResetArmed(true);
                  return;
                }
                resetDay();
                setResetArmed(false);
              }}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-all active:scale-95 ${
                resetArmed
                  ? "bg-peligro-500 border-peligro-500 text-white anim-blink"
                  : "border-cielo-600 text-cielo-200 hover:bg-cielo-700 hover:text-paper"
              }`}
            >
              <RedoIcon className="w-4 h-4" />
              {resetArmed ? "¿Confirmar?" : "Reiniciar día"}
            </button>
          </div>
        </div>
        <div className="bg-cielo-900/70">
          <div className="max-w-6xl mx-auto px-5 lg:px-8 py-3 flex items-center gap-4">
            <span className="w-12 h-12 rounded-lg bg-naranja-500 text-cacao-950 grid place-items-center shrink-0">
              <RoleIcon icon={pro.icon} className="w-7 h-7" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="font-display font-extrabold text-xl lg:text-2xl leading-tight truncate">{pro.rol}</h1>
              <p className="text-sm text-cielo-300 truncate">{pro.nombre} · {pro.office}</p>
            </div>
            <div className="hidden md:block">
              <LiveClock light />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 lg:px-8 py-6 grid lg:grid-cols-[380px_1fr] gap-6 items-start">
        {/* ===== columna cola ===== */}
        <section className="space-y-4">
          {/* atendiendo ahora */}
          {serving ? (
            <div key={serving.id + (serving.flash ?? 0)} className="anim-pop rounded-xl bg-cacao-800 text-paper p-5 shadow-lg">
              <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-durazno-200">Atendiendo ahora</p>
              <div className="mt-2 flex items-center gap-4">
                <p className="tnum font-display font-extrabold text-6xl text-naranja-400 leading-none">{pad3(serving.n)}</p>
                <div className="min-w-0">
                  <p className="font-display font-bold text-xl leading-tight truncate">{fullName(serving)}</p>
                  <p className="text-sm text-cacao-300">
                    llamada a las {fmtClock(serving.called!)} ·{" "}
                    {serving.flash ? "re-llamada " + relTime(serving.flash, now) : "esperando su ingreso"}
                  </p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  onClick={() => finishTicket(serving.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-naranja-500 hover:bg-naranja-400 text-cacao-950 font-display font-bold px-3 py-3 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
                >
                  <CheckIcon className="w-5 h-5" /> Finalizar
                </button>
                <button
                  onClick={() => recall(serving.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border-2 border-cacao-600 hover:bg-cacao-700 font-display font-bold px-3 py-3 transition-all active:scale-95"
                >
                  <BellIcon className="w-5 h-5 text-durazno-200" /> Re-llamar
                </button>
                <button
                  onClick={() => missTicket(serving.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border-2 border-peligro-500/60 text-peligro-500 hover:bg-peligro-500 hover:text-white font-display font-bold px-3 py-3 transition-all active:scale-95"
                  title="La persona no se presentó"
                >
                  <XIcon className="w-5 h-5" /> Ausente
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-cacao-200 bg-white p-5 text-center">
              <p className="font-display font-bold text-lg text-cacao-700">Sin atención en curso</p>
              <p className="text-sm text-cacao-400 mt-1">
                {waiting.length
                  ? "Llame al siguiente número para comenzar."
                  : "No hay personas en espera. Los nuevos números aparecerán aquí al instante."}
              </p>
            </div>
          )}

          <button
            onClick={() => callNext(pro.id)}
            disabled={!!serving || waiting.length === 0}
            className={`w-full inline-flex items-center justify-center gap-3 rounded-xl px-5 py-4 font-display font-extrabold text-xl transition-all ${
              serving || waiting.length === 0
                ? "bg-cacao-100 text-cacao-300 cursor-not-allowed"
                : "bg-naranja-500 hover:bg-naranja-400 text-cacao-950 shadow-[0_14px_30px_-12px_rgba(244,126,47,0.7)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] anim-ring"
            }`}
          >
            <BellIcon className="w-6 h-6" />
            {serving
              ? "Termine la atención actual"
              : waiting.length
                ? `Llamar al N° ${pad3(waiting[0].n)}`
                : "No hay números pendientes"}
          </button>

          {/* pendientes */}
          <div>
            <h2 className="flex items-center gap-2 font-display font-bold text-cacao-800 text-lg">
              <TicketIcon className="w-5 h-5 text-cielo-600" /> En espera
              <span className="tnum ml-auto rounded-full bg-cielo-100 text-cielo-700 text-sm font-bold px-3 py-0.5">
                {waiting.length}
              </span>
            </h2>
            <ul className="mt-3 space-y-2">
              {waiting.length === 0 && (
                <li className="rounded-lg border border-cacao-100 bg-white/70 px-4 py-3 text-sm text-cacao-400 italic">
                  Cola vacía por ahora.
                </li>
              )}
              {waiting.map((t, i) => (
                <li
                  key={t.id}
                  className={`anim-rise flex items-center gap-3 rounded-lg border bg-white px-4 py-3 transition-colors ${
                    i === 0 && !serving ? "border-naranja-400 shadow-[0_0_0_3px_rgba(244,126,47,0.15)]" : "border-cacao-100"
                  }`}
                  style={{ animationDelay: `${i * 0.04}s` }}
                >
                  <span className="tnum font-display font-extrabold text-2xl text-cielo-700 w-14">{pad3(t.n)}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-cacao-800 truncate">{fullName(t)}</span>
                    <span className="block text-xs text-cacao-400">
                      pidió hora {relTime(t.created, now)} · a las {fmtClock(t.created)}
                    </span>
                  </span>
                  {i === 0 && !serving && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-naranja-600 shrink-0">siguiente</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ===== columna contenido ===== */}
        <section>
          <div className="flex items-center gap-2 rounded-xl bg-white border border-cacao-100 p-1.5 w-fit">
            {(
              [
                { id: "cola", label: "Registro del día", icon: <PeopleIcon className="w-5 h-5" /> },
                { id: "stats", label: "Estadísticas", icon: <ChartIcon className="w-5 h-5" /> },
              ] as { id: Tab; label: string; icon: React.ReactNode }[]
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-display font-bold text-sm transition-all ${
                  tab === t.id ? "bg-cielo-700 text-paper shadow" : "text-cacao-500 hover:bg-cielo-50 hover:text-cielo-700"
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {tab === "cola" ? (
            <div className="mt-4 rounded-xl border border-cacao-100 bg-white overflow-hidden anim-fade">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-cacao-400 border-b border-cacao-100">
                    <th className="px-4 py-3 font-bold">N°</th>
                    <th className="px-4 py-3 font-bold">Persona</th>
                    <th className="px-4 py-3 font-bold">Hora</th>
                    <th className="px-4 py-3 font-bold">Espera</th>
                    <th className="px-4 py-3 font-bold">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {dayLog.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-cacao-400 italic">
                        Aún no hay atenciones registradas hoy.
                      </td>
                    </tr>
                  )}
                  {dayLog.map((t) => (
                    <tr key={t.id} className="border-b border-cacao-50 last:border-0 hover:bg-cielo-50/50 transition-colors">
                      <td className="tnum px-4 py-2.5 font-display font-bold text-cielo-700">{pad3(t.n)}</td>
                      <td className="px-4 py-2.5 font-semibold text-cacao-800">{fullName(t)}</td>
                      <td className="tnum px-4 py-2.5 text-cacao-500">{t.called ? fmtClock(t.called) : "—"}</td>
                      <td className="tnum px-4 py-2.5 text-cacao-500">
                        {t.called ? fmtDuration(t.created, t.called) : "—"}
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusChip t={t} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-4 space-y-4 anim-fade">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Kpi label="En espera" value={String(my?.waiting ?? 0)} tone="cielo" icon={<ClockIcon className="w-5 h-5" />} />
                <Kpi label="Atendidos" value={String(my?.served ?? 0)} tone="exito" icon={<CheckIcon className="w-5 h-5" />} />
                <Kpi
                  label="Espera prom."
                  value={my?.avgWaitMin == null ? "—" : `${Math.round(my.avgWaitMin)} min`}
                  tone="naranja"
                  icon={<ClockIcon className="w-5 h-5" />}
                />
                <Kpi label="Ausentes" value={String(my?.missed ?? 0)} tone="peligro" icon={<XIcon className="w-5 h-5" />} />
              </div>

              {/* comparativo por puesto */}
              <div className="rounded-xl border border-cacao-100 bg-white p-5">
                <h3 className="font-display font-bold text-cacao-800">Atenciones por puesto (hoy)</h3>
                <div className="mt-4 space-y-2.5">
                  {stats.perPro.map((s) => {
                    const p = proFrom(pros, s.pro);
                    const max = Math.max(1, ...stats.perPro.map((x) => x.served + x.waiting));
                    const total = s.served + s.waiting;
                    return (
                      <div key={s.pro} className={`flex items-center gap-3 ${s.pro === pro.id ? "" : "opacity-75"}`}>
                        <span className={`w-32 shrink-0 truncate text-sm font-semibold ${s.pro === pro.id ? "text-naranja-600" : "text-cacao-600"}`}>
                          {p.short}
                        </span>
                        <div className="flex-1 h-5 rounded-full bg-cacao-50 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${s.pro === pro.id ? "bg-naranja-500" : "bg-cielo-500"}`}
                            style={{ width: `${(total / max) * 100}%` }}
                          />
                        </div>
                        <span className="tnum w-8 text-right font-display font-bold text-cacao-700">{total}</span>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-cacao-400">
                  Total municipal del día: <strong className="tnum text-cacao-700">{stats.totalServed}</strong> atendidos ·{" "}
                  <strong className="tnum text-cacao-700">{stats.totalWaiting}</strong> en espera ·{" "}
                  <strong className="tnum text-cacao-700">{stats.totalMissed}</strong> ausentes
                </p>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* avisos internos de llegada */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 w-80 max-w-[calc(100vw-2.5rem)] pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="anim-rise flex items-center gap-3 rounded-xl border-2 border-naranja-300 bg-white shadow-[0_16px_40px_-12px_rgba(24,15,9,0.4)] p-3.5"
          >
            <span className="grid place-items-center w-10 h-10 rounded-lg bg-naranja-500 text-cacao-950 shrink-0">
              <BellIcon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="font-display font-bold text-cacao-800 leading-tight">Nueva persona en su fila</p>
              <p className="text-sm text-cacao-500 truncate">N° {pad3(t.n)} · {t.name}</p>
            </div>
            <span className="ml-auto w-2 h-2 rounded-full bg-naranja-500 anim-blink shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusChip({ t }: { t: Ticket }) {
  if (t.status === "serving")
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-naranja-100 text-naranja-700 border border-naranja-300 px-2.5 py-1 text-xs font-bold"><span className="w-1.5 h-1.5 rounded-full bg-naranja-500 anim-blink" />atendiendo</span>;
  if (t.status === "done")
    return <span className="rounded-full bg-exito-100 text-exito-600 border border-exito-500/40 px-2.5 py-1 text-xs font-bold">atendido</span>;
  return <span className="rounded-full bg-peligro-100 text-peligro-600 border border-peligro-500/30 px-2.5 py-1 text-xs font-bold">ausente</span>;
}

function Kpi({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string;
  tone: "cielo" | "exito" | "naranja" | "peligro";
  icon: React.ReactNode;
}) {
  const tones: Record<string, string> = {
    cielo: "bg-cielo-100 text-cielo-700",
    exito: "bg-exito-100 text-exito-600",
    naranja: "bg-naranja-100 text-naranja-700",
    peligro: "bg-peligro-100 text-peligro-600",
  };
  return (
    <div className="rounded-xl border border-cacao-100 bg-white p-4">
      <span className={`inline-grid place-items-center w-10 h-10 rounded-lg ${tones[tone]}`}>{icon}</span>
      <p className="tnum mt-2 font-display font-extrabold text-3xl text-cacao-800">{value}</p>
      <p className="text-xs font-semibold uppercase tracking-wider text-cacao-400 mt-0.5">{label}</p>
    </div>
  );
}
