import { useEffect, useMemo, useRef, useState } from "react";
import type { Route } from "../App";
import { pad3, proFrom } from "../lib/data";
import {
  estimateFor,
  servingOf,
  takeTicket,
  usePros,
  useQueue,
  useSettings,
  waitingOf,
  type Ticket,
} from "../lib/store";
import {
  ArrowLeft,
  ArrowRight,
  CheckIcon,
  HandTapIcon,
  LockIcon,
  RoleIcon,
  XIcon,
} from "../components/icons";
import { Contours, Dots, LiveClock, MuniWordmark } from "../components/ui";

type Step = "select" | "form" | "ticket";
const COUNTDOWN = 25;
const HOLD_MS = 2500;

export default function Kiosk({ go }: { go: (r: Route) => void }) {
  const state = useQueue();
  const pros = usePros();
  const settings = useSettings();

  const [step, setStep] = useState<Step>("select");
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [last, setLast] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [count, setCount] = useState(COUNTDOWN);
  const nameRef = useRef<HTMLInputElement>(null);

  /* mantenimiento: mantener presionado el logo para salir cuando está bloqueado */
  const [hold, setHold] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const pro = selected ? proFrom(pros, selected) : null;
  const locked = settings.lockKiosk;

  useEffect(() => {
    if (step !== "ticket") return;
    setCount(COUNTDOWN);
    const id = setInterval(() => setCount((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [step, ticket?.id]);

  useEffect(() => {
    if (count <= 0) resetFlow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  useEffect(() => {
    if (step === "form") setTimeout(() => nameRef.current?.focus(), 350);
  }, [step]);

  useEffect(() => {
    if (shake > 0) nameRef.current?.focus();
  }, [shake]);

  useEffect(
    () => () => {
      if (holdTimer.current) clearInterval(holdTimer.current);
    },
    []
  );

  function startHold() {
    if (!locked) return;
    setHold(0.001);
    holdTimer.current = setInterval(() => {
      setHold((h) => {
        const nh = h + 40 / HOLD_MS;
        if (nh >= 1) {
          if (holdTimer.current) clearInterval(holdTimer.current);
          setConfirmExit(true);
          return 0;
        }
        return nh;
      });
    }, 40);
  }

  function endHold() {
    if (holdTimer.current) clearInterval(holdTimer.current);
    setHold(0);
  }

  function resetFlow() {
    setStep("select");
    setSelected(null);
    setName("");
    setLast("");
    setError(null);
    setTicket(null);
  }

  function choosePro(id: string) {
    setSelected(id);
    setStep("form");
    setError(null);
  }

  function submit() {
    if (!selected) return;
    if (name.trim().length < 2 || last.trim().length < 2) {
      setError("Escriba su nombre y su apellido para continuar.");
      setShake((s) => s + 1);
      return;
    }
    const t = takeTicket(selected, name, last);
    setTicket(t);
    setStep("ticket");
  }

  const estimate = useMemo(
    () => (ticket ? estimateFor(state, ticket) : null),
    // se calcula una sola vez al emitir el ticket
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ticket?.id]
  );

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col relative overflow-x-hidden">
      <Dots className="absolute right-0 top-24 h-72 w-80 text-cielo-200/60 pointer-events-none" />

      {/* ======= comprobante ======= */}
      {step === "ticket" && ticket && pro && estimate && (
        <div className="fixed inset-0 z-50 bg-cacao-950 text-paper flex flex-col items-center justify-center p-6 overflow-hidden">
          <Contours className="absolute inset-x-0 bottom-0 h-80 w-full text-cacao-600" />
          <Dots className="absolute left-0 top-0 h-72 w-72 text-cacao-700" />

          <div className="absolute top-6 right-6 flex items-center gap-3 text-cacao-300">
            <span className="text-sm font-medium">Vuelve al inicio en</span>
            <span className="relative grid place-items-center w-14 h-14">
              <svg viewBox="0 0 48 48" className="w-14 h-14 -rotate-90">
                <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                <circle
                  cx="24" cy="24" r="20" fill="none" stroke="#f47e2f" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 20}
                  strokeDashoffset={2 * Math.PI * 20 * (1 - count / COUNTDOWN)}
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <span className="tnum absolute font-display font-bold text-naranja-400">{Math.max(count, 0)}</span>
            </span>
          </div>

          <div className="relative text-center max-w-3xl w-full">
            <p className="anim-pop inline-flex items-center gap-2 rounded-full bg-cacao-800 border border-cacao-600 px-4 py-1.5 text-sm font-semibold text-durazno-200">
              <CheckIcon className="w-4 h-4" /> Número asignado con éxito
            </p>

            <p className="mt-6 text-cacao-300 font-semibold tracking-[0.3em] uppercase text-sm">Su número de atención es</p>
            <p
              key={ticket.id}
              className="anim-pop tnum font-display font-extrabold text-[8.5rem] sm:text-[11rem] leading-none text-naranja-500 drop-shadow-[0_10px_50px_rgba(244,126,47,0.35)]"
              style={{ animationDelay: "0.08s" }}
            >
              {pad3(ticket.n)}
            </p>

            <div className="anim-rise mt-4 grid sm:grid-cols-3 gap-3 text-left" style={{ animationDelay: "0.2s" }}>
              <div className="rounded-lg bg-cacao-900/90 border border-cacao-700 p-4">
                <p className="text-[11px] tracking-[0.18em] uppercase font-bold text-cacao-300">Solicitante</p>
                <p className="mt-1 font-display font-bold text-xl text-paper">{ticket.name} {ticket.last}</p>
              </div>
              <div className="rounded-lg bg-cacao-900/90 border border-cacao-700 p-4">
                <p className="text-[11px] tracking-[0.18em] uppercase font-bold text-cacao-300">Profesional</p>
                <p className="mt-1 font-display font-bold text-xl text-paper leading-tight">{pro.rol}</p>
                <p className="text-sm text-cacao-300">{pro.nombre} · {pro.office}</p>
              </div>
              <div className="rounded-lg bg-cacao-900/90 border border-cacao-700 p-4">
                <p className="text-[11px] tracking-[0.18em] uppercase font-bold text-cacao-300">Su espera</p>
                <p className="mt-1 font-display font-bold text-xl text-naranja-400">
                  {estimate.ahead === 0 ? "Pase directo" : `≈ ${estimate.minutes} min`}
                </p>
                <p className="text-sm text-cacao-300">
                  {estimate.ahead === 0
                    ? "No hay nadie delante suyo"
                    : `${estimate.ahead} ${estimate.ahead === 1 ? "persona" : "personas"} antes de usted`}
                </p>
              </div>
            </div>

            <p className="anim-rise mt-6 text-cacao-300" style={{ animationDelay: "0.3s" }}>
              Atención: la <strong className="text-paper">pantalla de la sala</strong> mostrará su número y
              anunciará su nombre cuando sea su turno.
            </p>

            <button
              onClick={resetFlow}
              className="anim-rise mt-6 inline-flex items-center gap-3 rounded-xl bg-naranja-500 hover:bg-naranja-400 text-cacao-950 font-display font-bold text-xl px-10 py-4 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
              style={{ animationDelay: "0.36s" }}
            >
              Listo, tomar otro número <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* ======= confirmación de salida (mantener logo) ======= */}
      {confirmExit && (
        <div className="fixed inset-0 z-[60] bg-cacao-950/60 backdrop-blur-[2px] grid place-items-center p-6 anim-fade">
          <div className="anim-pop bg-paper rounded-xl border-2 border-cacao-200 shadow-2xl max-w-sm w-full p-6 text-center">
            <span className="mx-auto grid place-items-center w-14 h-14 rounded-full bg-naranja-100 text-naranja-600">
              <LockIcon className="w-7 h-7" />
            </span>
            <h3 className="mt-3 font-display font-extrabold text-2xl text-cacao-800">¿Salir del tótem?</h3>
            <p className="mt-1 text-sm text-cacao-500">
              Esta zona es solo para mantenimiento del equipo municipal.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                onClick={() => setConfirmExit(false)}
                className="rounded-lg border-2 border-cacao-200 bg-white px-4 py-3 font-display font-bold text-cacao-700 hover:bg-cacao-50 active:scale-95 transition-all"
              >
                No, volver
              </button>
              <button
                onClick={() => go("setup")}
                className="rounded-lg bg-cielo-700 hover:bg-cielo-600 text-paper px-4 py-3 font-display font-bold active:scale-95 transition-all"
              >
                Ir a configuración
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======= barra superior ======= */}
      <header className="relative z-10 flex items-center justify-between gap-4 px-6 lg:px-10 py-4 border-b border-cacao-100 bg-white/70 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          {!locked && (
            <button
              onClick={() => go("setup")}
              className="grid place-items-center w-12 h-12 rounded-lg border border-cacao-200 bg-white text-cacao-600 hover:bg-cielo-50 hover:border-cielo-400 active:scale-95 transition-all"
              aria-label="Volver a configuración"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
          )}
          {/* logo: mantener presionado para salir cuando está bloqueado */}
          <div
            className="relative select-none touch-none cursor-default"
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            onPointerCancel={endHold}
            onContextMenu={(e) => e.preventDefault()}
            title={locked ? "Mantener presionado 2,5 s para configuración" : undefined}
          >
            <MuniWordmark />
            {hold > 0 && (
              <svg viewBox="0 0 48 48" className="absolute -left-2 top-1/2 -translate-y-1/2 w-13 h-13 -rotate-90 pointer-events-none" style={{ width: 52, height: 52 }}>
                <circle cx="24" cy="24" r="21" fill="none" stroke="#f47e2f" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 21}
                  strokeDashoffset={2 * Math.PI * 21 * (1 - hold)}
                />
              </svg>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {locked && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-naranja-100 text-naranja-700 border border-naranja-300 px-3 py-1 text-xs font-bold">
              <LockIcon className="w-3.5 h-3.5" /> Tótem bloqueado
            </span>
          )}
          <LiveClock />
        </div>
      </header>

      {/* ======= paso: elegir profesional ======= */}
      {step === "select" && (
        <main className="relative z-10 flex-1 flex flex-col px-6 lg:px-10 py-6 lg:py-8 max-w-6xl w-full mx-auto">
          <div className="text-center">
            <p className="anim-rise inline-flex items-center gap-2 text-cielo-600 font-semibold text-sm tracking-[0.2em] uppercase">
              <HandTapIcon className="w-5 h-5" /> Tótem ciudadano
            </p>
            <h1 className="anim-rise font-display font-extrabold text-4xl lg:text-5xl text-cacao-800 mt-2" style={{ animationDelay: "0.06s" }}>
              ¿Con quién se quiere atender?
            </h1>
            <p className="anim-rise mt-2 text-cacao-400 text-lg" style={{ animationDelay: "0.12s" }}>
              Toque el área que necesita. El equipo social municipal está a su servicio.
            </p>
          </div>

          {pros.length === 0 ? (
            <div className="mt-10 rounded-xl border-2 border-dashed border-cacao-200 bg-white p-10 text-center">
              <p className="font-display font-bold text-2xl text-cacao-700">No hay profesionales disponibles</p>
              <p className="mt-2 text-cacao-400">
                Administración aún no ha cargado el equipo de hoy. Avise en la mesa de informaciones.
              </p>
            </div>
          ) : (
            <div className="stagger mt-8 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 lg:gap-4">
              {pros.map((p) => {
                const waiting = waitingOf(state, p.id).length;
                const busy = servingOf(state, p.id) !== null;
                return (
                  <button
                    key={p.id}
                    onClick={() => choosePro(p.id)}
                    className="group relative text-left rounded-xl border border-cacao-100 bg-white p-4 lg:p-5 shadow-[0_8px_24px_-18px_rgba(24,15,9,0.5)] transition-all duration-300 hover:-translate-y-1.5 hover:border-cielo-400 hover:shadow-[0_18px_36px_-16px_rgba(33,120,191,0.35)] active:scale-[0.97] min-h-[168px] flex flex-col"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="w-12 h-12 rounded-lg bg-cielo-800 text-durazno-200 grid place-items-center transition-all duration-300 group-hover:bg-cielo-700 group-hover:-rotate-6 group-hover:scale-110">
                        <RoleIcon icon={p.icon} className="w-7 h-7" />
                      </span>
                      <span
                        className={`tnum text-[11px] font-bold rounded-full px-2.5 py-1 border ${
                          waiting > 0
                            ? "bg-naranja-100 text-naranja-700 border-naranja-300"
                            : busy
                              ? "bg-durazno-100 text-cacao-600 border-durazno-300"
                              : "bg-cielo-50 text-cielo-700 border-cielo-200"
                        }`}
                      >
                        {waiting > 0 ? `${waiting} en espera` : busy ? "atendiendo" : "libre"}
                      </span>
                    </span>
                    <span className="mt-3 font-display font-bold text-lg leading-tight text-cacao-800">{p.rol}</span>
                    <span className="mt-1 text-[13px] leading-snug text-cacao-400 flex-1">{p.funcion}</span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-naranja-600 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
                      Tomar número <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <p className="mt-6 text-center text-sm text-cacao-400">
            El número es gratuito · Si tiene dudas, acérquese a la mesa de informaciones del hall central.
          </p>
        </main>
      )}

      {/* ======= paso: datos ======= */}
      {step === "form" && pro && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end bg-cacao-950/50 backdrop-blur-[2px] anim-fade" onClick={resetFlow}>
          <div
            className="anim-sheet relative bg-paper rounded-t-2xl max-w-3xl w-full mx-auto p-6 lg:p-10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Contours className="absolute inset-x-0 top-0 h-40 w-full text-cielo-200 pointer-events-none" />
            <button
              onClick={resetFlow}
              className="absolute top-4 right-4 grid place-items-center w-11 h-11 rounded-lg border border-cacao-200 bg-white text-cacao-600 hover:bg-cielo-50 active:scale-95 transition-all"
              aria-label="Cancelar"
            >
              <XIcon className="w-5 h-5" />
            </button>

            <div className="relative flex items-center gap-4">
              <span className="w-16 h-16 rounded-xl bg-cielo-800 text-durazno-200 grid place-items-center shrink-0">
                <RoleIcon icon={pro.icon} className="w-9 h-9" />
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-naranja-600">Está pidiendo atención con</p>
                <p className="font-display font-extrabold text-2xl text-cacao-800 leading-tight">{pro.rol}</p>
                <p className="text-sm text-cacao-400">{pro.nombre} · {pro.office}</p>
              </div>
            </div>

            <div key={shake} className={shake ? "anim-shake relative mt-6" : "relative mt-6"}>
              <label className="block">
                <span className="text-sm font-bold text-cacao-700">Nombre</span>
                <input
                  ref={nameRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="Ej.: María Elena"
                  className={`mt-1 w-full rounded-xl border-2 bg-white px-4 py-4 text-xl font-medium text-ink placeholder:text-cacao-200 focus:outline-none transition-colors ${
                    error ? "border-peligro-500" : "border-cacao-200 focus:border-naranja-500"
                  }`}
                />
              </label>
              <label className="block mt-4">
                <span className="text-sm font-bold text-cacao-700">Apellido</span>
                <input
                  value={last}
                  onChange={(e) => setLast(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="Ej.: Cortés Alfaro"
                  className={`mt-1 w-full rounded-xl border-2 bg-white px-4 py-4 text-xl font-medium text-ink placeholder:text-cacao-200 focus:outline-none transition-colors ${
                    error ? "border-peligro-500" : "border-cacao-200 focus:border-naranja-500"
                  }`}
                />
              </label>
              {error && <p className="mt-3 text-sm font-semibold text-peligro-600 anim-rise">{error}</p>}
            </div>

            <div className="relative mt-7 flex flex-col sm:flex-row gap-3">
              <button
                onClick={resetFlow}
                className="sm:w-44 rounded-xl border-2 border-cacao-200 bg-white px-6 py-4 font-display font-bold text-lg text-cacao-700 hover:bg-cacao-50 active:scale-95 transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={submit}
                className="flex-1 inline-flex items-center justify-center gap-3 rounded-xl bg-cielo-700 hover:bg-cielo-600 text-paper font-display font-bold text-xl px-6 py-4 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
              >
                <HandTapIcon className="w-6 h-6 text-durazno-200" />
                Tomar mi número
                <ArrowRight className="w-6 h-6 text-durazno-200" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
