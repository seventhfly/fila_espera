import { computeStats, servingOf, useQueue, fmtClock } from "../lib/store";
import { PROFESSIONALS, pad3 } from "../lib/data";
import { Contours, Dots, LiveClock, MuniMark } from "../components/ui";
import { DeskIcon, HandTapIcon, ScreenIcon, ArrowRight } from "../components/icons";

export type View = "home" | "kiosk" | "panel" | "board";

export default function Home({ go }: { go: (v: View) => void }) {
  const state = useQueue();
  const stats = computeStats(state);

  const serving = PROFESSIONALS.map((p) => ({ pro: p, t: servingOf(state, p.id) })).filter(
    (x) => x.t !== null
  );

  const modes = [
    {
      id: "kiosk" as View,
      icon: <HandTapIcon className="w-8 h-8" />,
      kicker: "Para vecinos y vecinas",
      title: "Tótem ciudadano",
      desc: "Elija un profesional del equipo social e ingrese su nombre para recibir su número de atención.",
      cls: "bg-sun-500 hover:bg-sun-400 text-pine-950",
      iconCls: "bg-pine-950/10 text-pine-950",
    },
    {
      id: "panel" as View,
      icon: <DeskIcon className="w-8 h-8" />,
      kicker: "Para el equipo social",
      title: "Panel del profesional",
      desc: "Gestione su cola: llame el siguiente número, registre la atención y revise sus estadísticas del día.",
      cls: "bg-pine-700 hover:bg-pine-600 text-paper",
      iconCls: "bg-paper/10 text-sun-300",
    },
    {
      id: "board" as View,
      icon: <ScreenIcon className="w-8 h-8" />,
      kicker: "Para la sala de espera",
      title: "Pantalla de llamados",
      desc: "Pizarra en vivo que muestra qué número se está atendiendo en cada oficina, con aviso sonoro.",
      cls: "bg-pine-950 hover:bg-pine-900 text-paper",
      iconCls: "bg-sun-500/15 text-sun-400",
    },
  ];

  return (
    <div className="min-h-screen lg:h-screen flex flex-col lg:flex-row bg-paper text-ink overflow-hidden">
      {/* ======= franja institucional ======= */}
      <aside className="relative lg:w-[44%] shrink-0 bg-pine-950 text-paper overflow-hidden">
        <Contours className="absolute inset-x-0 bottom-0 h-72 w-full text-pine-400" />
        <Dots className="absolute right-0 top-0 h-64 w-64 text-pine-700/60" />
        <div className="anim-drift absolute -right-10 top-16 text-pine-800">
          <MuniMark className="w-64 h-64" />
        </div>

        <div className="relative z-10 flex flex-col justify-between h-full min-h-[320px] p-8 lg:p-12">
          <div className="anim-rise">
            <div className="flex items-center gap-4">
              <MuniMark className="w-14 h-14 text-sun-400" />
              <div>
                <p className="font-display font-bold text-2xl leading-tight">Municipalidad de Canela</p>
                <p className="text-xs font-semibold tracking-[0.24em] uppercase text-pine-200">
                  Dirección de Desarrollo Social
                </p>
              </div>
            </div>
          </div>

          <div className="anim-rise py-8" style={{ animationDelay: "0.08s" }}>
            <p className="text-sun-400 font-semibold text-sm tracking-[0.2em] uppercase">Sistema de atención ciudadana</p>
            <h1 className="mt-3 font-display font-extrabold text-5xl lg:text-6xl leading-[1.02]">
              Su número,
              <br />
              su atención,
              <br />
              <span className="text-sun-400">sin filas de pie.</span>
            </h1>
            <p className="mt-4 max-w-md text-pine-200 text-base leading-relaxed">
              10 profesionales del equipo social a su disposición. Tome su número en el tótem y
              espere cómodo: la pantalla de sala le avisará.
            </p>
          </div>

          <div className="anim-rise flex items-end justify-between gap-6" style={{ animationDelay: "0.16s" }}>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="tnum font-display font-extrabold text-4xl text-sun-400">{stats.totalServed}</p>
                <p className="text-xs text-pine-300 font-medium mt-0.5">atendidos hoy</p>
              </div>
              <div>
                <p className="tnum font-display font-extrabold text-4xl text-paper">{stats.totalWaiting}</p>
                <p className="text-xs text-pine-300 font-medium mt-0.5">en espera</p>
              </div>
              <div>
                <p className="tnum font-display font-extrabold text-4xl text-paper">{stats.totalServing}</p>
                <p className="text-xs text-pine-300 font-medium mt-0.5">atendiendo</p>
              </div>
            </div>
            <LiveClock light />
          </div>
        </div>
      </aside>

      {/* ======= selector de ambientes ======= */}
      <main className="relative flex-1 flex flex-col justify-center p-8 lg:p-14 overflow-y-auto">
        <Dots className="absolute left-0 bottom-0 h-56 w-72 text-pine-200/70" />

        <div className="relative max-w-2xl w-full mx-auto lg:mx-0">
          <p className="anim-rise text-sm font-semibold text-pine-500 tracking-wide">
            Elija un ambiente para comenzar
          </p>
          <h2 className="anim-rise font-display font-extrabold text-3xl lg:text-4xl text-pine-900 mt-1" style={{ animationDelay: "0.05s" }}>
            ¿Cómo quiere usar el sistema?
          </h2>

          <div className="mt-8 space-y-4">
            {modes.map((m, i) => (
              <button
                key={m.id}
                onClick={() => go(m.id)}
                className={`anim-rise group w-full text-left rounded-xl p-5 lg:p-6 flex items-center gap-5 shadow-[0_10px_30px_-18px_rgba(7,31,25,0.5)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(7,31,25,0.55)] active:translate-y-0 active:scale-[0.99] ${m.cls}`}
                style={{ animationDelay: `${0.12 + i * 0.08}s` }}
              >
                <span className={`shrink-0 w-16 h-16 rounded-lg grid place-items-center ${m.iconCls} transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}>
                  {m.icon}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[11px] font-bold tracking-[0.18em] uppercase opacity-70">{m.kicker}</span>
                  <span className="block font-display font-bold text-2xl leading-tight mt-0.5">{m.title}</span>
                  <span className="block text-sm opacity-80 mt-1 leading-snug">{m.desc}</span>
                </span>
                <ArrowRight className="w-7 h-7 shrink-0 opacity-60 transition-transform duration-300 group-hover:translate-x-1.5" />
              </button>
            ))}
          </div>

          {/* ahora atendiendo */}
          <div className="anim-rise mt-8" style={{ animationDelay: "0.4s" }}>
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-pine-400">Ahora atendiendo</p>
            {serving.length === 0 ? (
              <p className="mt-2 text-sm text-pine-400 italic">
                Ninguna oficina está llamando en este momento{state.next > 1 ? " — los números en espera aparecerán aquí" : ""}.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {serving.slice(0, 6).map(({ pro, t }) => (
                  <span key={t!.id} className="inline-flex items-center gap-2 rounded-full border border-pine-200 bg-white/70 px-3 py-1.5 text-sm font-medium text-pine-800">
                    <span className="tnum font-display font-extrabold text-pine-900">N° {pad3(t!.n)}</span>
                    <span className="text-pine-400">·</span>
                    {pro.short}
                    <span className="w-1.5 h-1.5 rounded-full bg-pine-500 anim-blink" />
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <p className="relative mt-8 text-xs text-pine-400">
          Canela · Provincia de Choapa · {fmtClock(Date.now())} hrs — los tres ambientes comparten la cola en tiempo real.
        </p>
      </main>
    </div>
  );
}
