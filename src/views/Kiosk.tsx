import { useEffect, useMemo, useRef, useState } from "react";
import { PROFESSIONALS, pad3, proById } from "../lib/data";
import {
  estimateFor,
  takeTicket,
  useQueue,
  waitingOf,
  servingOf,
  type Ticket,
} from "../lib/store";
import { ArrowLeft, ArrowRight, CheckIcon, HandTapIcon, RoleIcon, XIcon } from "../components/icons";
import { Contours, Dots, LiveClock, MuniWordmark } from "../components/ui";

type Step = "select" | "form" | "ticket";

const COUNTDOWN = 25;

export default function Kiosk({ back }: { back: () => void }) {
  const state = useQueue();
  const [step, setStep] = useState<Step>("select");
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [last, setLast] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [count, setCount] = useState(COUNTDOWN);
  const nameRef = useRef<HTMLInputElement>(null);

  const pro = selected ? proById(selected) : null;

  /* cuenta regresiva del comprobante */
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

  /* tras un error de validación, devolver el foco al nombre */
  useEffect(() => {
    if (shake > 0) nameRef.current?.focus();
  }, [shake]);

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
      <Dots className="absolute right-0 top-24 h-72 w-80 text-pine-200/60 pointer-events-none" />

      {/* ======= comprobante: pantalla completa ======= */}
      {step === "ticket" && ticket && pro && estimate && (
        <div className="fixed inset-0 z-50 bg-pine-950 text-paper flex flex-col items-center justify-center p-6 overflow-hidden">
          <Contours className="absolute inset-x-0 bottom-0 h-80 w-full text-pine-500" />
          <Dots className="absolute left-0 top-0 h-72 w-72 text-pine-700" />

          {/* anillo de cuenta regresiva */}
          <div className="absolute top-6 right-6 flex items-center gap-3 text-pine-300">
            <span className="text-sm font-medium">Vuelve al inicio en</span>
            <span className="relative grid place-items-center w-14 h-14">
              <svg viewBox="0 0 48 48" className="w-14 h-14 -rotate-90">
                <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                <circle
                  cx="24" cy="24" r="20" fill="none" stroke="#e9a13b" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 20}
                  strokeDashoffset={2 * Math.PI * 20 * (1 - count / COUNTDOWN)}
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <span className="tnum absolute font-display font-bold text-sun-400">{Math.max(count, 0)}</span>
            </span>
          </div>

          <div className="relative text-center max-w-3xl w-full">
            <p className="anim-pop inline-flex items-center gap-2 rounded-full bg-pine-800 border border-pine-700 px-4 py-1.5 text-sm font-semibold text-sun-300">
              <CheckIcon className="w-4 h-4" /> Número asignado con éxito
            </p>

            <p className="mt-6 text-pine-200 font-semibold tracking-[0.3em] uppercase text-sm">Su número de atención es</p>
            <p
              key={ticket.id}
              className="anim-pop tnum font-display font-extrabold text-[8.5rem] sm:text-[11rem] leading-none text-sun-400 drop-shadow-[0_10px_50px_rgba(233,161,59,0.35)]"
              style={{ animationDelay: "0.08s" }}
            >
              {pad3(ticket.n)}
            </p>

            <div className="anim-rise mt-4 grid sm:grid-cols-3 gap-3 text-left" style={{ animationDelay: "0.2s" }}>
              <div className="rounded-lg bg-pine-900/90 border border-pine-800 p-4">
                <p className="text-[11px] tracking-[0.18em] uppercase font-bold text-pine-300">Solicitante</p>
                <p className="mt-1 font-display font-bold text-xl text-paper">{ticket.name} {ticket.last}</p>
              </div>
              <div className="rounded-lg bg-pine-900/90 border border-pine-800 p-4">
                <p className="text-[11px] tracking-[0.18em] uppercase font-bold text-pine-300">Profesional</p>
                <p className="mt-1 font-display font-bold text-xl text-paper leading-tight">{pro.rol}</p>
                <p className="text-sm text-pine-300">{pro.nombre} · {pro.office}</p>
              </div>
              <div className="rounded-lg bg-pine-900/90 border border-pine-800 p-4">
                <p className="text-[11px] tracking-[0.18em] uppercase font-bold text-pine-300">Su espera</p>
                <p className="mt-1 font-display font-bold text-xl text-sun-400">
                  {estimate.ahead === 0 ? "Pase directo" : `≈ ${estimate.minutes} min`}
                </p>
                <p className="text-sm text-pine-300">
                  {estimate.ahead === 0
                    ? "No hay nadie delante suyo"
                    : `${estimate.ahead} ${estimate.ahead === 1 ? "persona" : "personas"} antes de usted`}
                </p>
              </div>
            </div>

            <p className="anim-rise mt-6 text-pine-200" style={{ animationDelay: "0.3s" }}>
              Atención: la <strong className="text-paper">pantalla de sala</strong> mostrará su número cuando sea su turno.
            </p>

            <button
              onClick={resetFlow}
              className="anim-rise mt-6 inline-flex items-center gap-3 rounded-xl bg-sun-500 hover:bg-sun-400 text-pine-950 font-display font-bold text-xl px-10 py-4 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
              style={{ animationDelay: "0.36s" }}
            >
              Listo, tomar otro número <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* ======= barra superior ======= */}
      <header className="relative z-10 flex items-center justify-between gap-4 px-6 lg:px-10 py-4 border-b border-pine-100 bg-white/60 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={step === "select" ? back : resetFlow}
            className="grid place-items-center w-12 h-12 rounded-lg border border-pine-200 bg-white text-pine-700 hover:bg-pine-50 hover:border-pine-300 active:scale-95 transition-all"
            aria-label="Volver"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <MuniWordmark />
        </div>
        <LiveClock />
      </header>

      {/* ======= paso: elegir profesional ======= */}
      {step === "select" && (
        <main className="relative z-10 flex-1 flex flex-col px-6 lg:px-10 py-6 lg:py-8 max-w-6xl w-full mx-auto">
          <div className="text-center">
            <p className="anim-rise inline-flex items-center gap-2 text-pine-500 font-semibold text-sm tracking-[0.2em] uppercase">
              <HandTapIcon className="w-5 h-5" /> Tótem ciudadano
            </p>
            <h1 className="anim-rise font-display font-extrabold text-4xl lg:text-5xl text-pine-900 mt-2" style={{ animationDelay: "0.06s" }}>
              ¿Con quién se quiere atender?
            </h1>
            <p className="anim-rise mt-2 text-pine-500 text-lg" style={{ animationDelay: "0.12s" }}>
              Toque el área que necesita. Son 10 profesionales a su servicio.
            </p>
          </div>

          <div className="stagger mt-8 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 lg:gap-4">
            {PROFESSIONALS.map((p) => {
              const waiting = waitingOf(state, p.id).length;
              const busy = servingOf(state, p.id) !== null;
              return (
                <button
                  key={p.id}
                  onClick={() => choosePro(p.id)}
                  className="group relative text-left rounded-xl border border-pine-100 bg-white p-4 lg:p-5 shadow-[0_8px_24px_-18px_rgba(7,31,25,0.5)] transition-all duration-300 hover:-translate-y-1.5 hover:border-pine-300 hover:shadow-[0_18px_36px_-16px_rgba(7,31,25,0.45)] active:scale-[0.97] min-h-[168px] flex flex-col"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="w-12 h-12 rounded-lg bg-pine-700 text-sun-300 grid place-items-center transition-all duration-300 group-hover:bg-pine-600 group-hover:-rotate-6 group-hover:scale-110">
                      <RoleIcon icon={p.icon} className="w-7 h-7" />
                    </span>
                    <span
                      className={`tnum text-[11px] font-bold rounded-full px-2.5 py-1 border ${
                        waiting > 0
                          ? "bg-sun-100 text-sun-700 border-sun-300"
                          : "bg-pine-50 text-pine-600 border-pine-200"
                      }`}
                    >
                      {waiting > 0 ? `${waiting} en espera` : busy ? "atendiendo" : "libre"}
                    </span>
                  </span>
                  <span className="mt-3 font-display font-bold text-lg leading-tight text-pine-900">{p.rol}</span>
                  <span className="mt-1 text-[13px] leading-snug text-pine-500 flex-1">{p.funcion}</span>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-sun-600 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
                    Tomar número <ArrowRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-center text-sm text-pine-400">
            El número es gratuito · Si tiene dudas, acérquese a la mesa de informaciones del hall central.
          </p>
        </main>
      )}

      {/* ======= paso: datos + confirmación ======= */}
      {step === "form" && pro && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end bg-pine-950/50 backdrop-blur-[2px] anim-fade" onClick={resetFlow}>
          <div
            className="anim-sheet relative bg-paper rounded-t-2xl max-w-3xl w-full mx-auto p-6 lg:p-10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Contours className="absolute inset-x-0 top-0 h-40 w-full text-pine-200 pointer-events-none" />
            <button
              onClick={resetFlow}
              className="absolute top-4 right-4 grid place-items-center w-11 h-11 rounded-lg border border-pine-200 bg-white text-pine-600 hover:bg-pine-50 active:scale-95 transition-all"
              aria-label="Cancelar"
            >
              <XIcon className="w-5 h-5" />
            </button>

            <div className="relative flex items-center gap-4">
              <span className="w-16 h-16 rounded-xl bg-pine-700 text-sun-300 grid place-items-center shrink-0">
                <RoleIcon icon={pro.icon} className="w-9 h-9" />
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-sun-600">Está pidiendo hora con</p>
                <p className="font-display font-extrabold text-2xl text-pine-900 leading-tight">{pro.rol}</p>
                <p className="text-sm text-pine-500">{pro.nombre} · {pro.office}</p>
              </div>
            </div>

            <div key={shake} className={shake ? "anim-shake relative mt-6" : "relative mt-6"}>
              <label className="block">
                <span className="text-sm font-bold text-pine-700">Nombre</span>
                <input
                  ref={nameRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="Ej.: María Elena"
                  className={`mt-1 w-full rounded-xl border-2 bg-white px-4 py-4 text-xl font-medium text-ink placeholder:text-pine-300 focus:outline-none transition-colors ${
                    error ? "border-clay-500" : "border-pine-200 focus:border-sun-500"
                  }`}
                />
              </label>
              <label className="block mt-4">
                <span className="text-sm font-bold text-pine-700">Apellido</span>
                <input
                  value={last}
                  onChange={(e) => setLast(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="Ej.: Cortés Alfaro"
                  className={`mt-1 w-full rounded-xl border-2 bg-white px-4 py-4 text-xl font-medium text-ink placeholder:text-pine-300 focus:outline-none transition-colors ${
                    error ? "border-clay-500" : "border-pine-200 focus:border-sun-500"
                  }`}
                />
              </label>
              {error && (
                <p className="mt-3 text-sm font-semibold text-clay-600 anim-rise">{error}</p>
              )}
            </div>

            <div className="relative mt-7 flex flex-col sm:flex-row gap-3">
              <button
                onClick={resetFlow}
                className="sm:w-44 rounded-xl border-2 border-pine-200 bg-white px-6 py-4 font-display font-bold text-lg text-pine-700 hover:bg-pine-50 active:scale-95 transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={submit}
                className="flex-1 inline-flex items-center justify-center gap-3 rounded-xl bg-pine-700 hover:bg-pine-600 text-paper font-display font-bold text-xl px-6 py-4 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
              >
                <HandTapIcon className="w-6 h-6 text-sun-300" />
                Tomar mi número
                <ArrowRight className="w-6 h-6 text-sun-300" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
