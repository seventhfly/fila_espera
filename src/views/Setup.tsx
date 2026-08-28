import type { Route } from "../App";
import { computeStats, useQueue, usePros, useSettings } from "../lib/store";
import {
  Contours,
  Dots,
  LiveClock,
  MuniLogo,
} from "../components/ui";
import {
  ArrowRight,
  DeskIcon,
  GearIcon,
  HandTapIcon,
  LockIcon,
  ScreenIcon,
  ShieldIcon,
} from "../components/icons";

export default function Setup({ go }: { go: (r: Route) => void }) {
  const queue = useQueue();
  const pros = usePros();
  const settings = useSettings();
  const stats = computeStats(queue, pros);

  const options: {
    route: Route;
    icon: React.ReactNode;
    kicker: string;
    title: string;
    desc: string;
    device: string;
    cls: string;
    iconCls: string;
    locked?: boolean;
  }[] = [
    {
      route: "totem",
      icon: <HandTapIcon className="w-8 h-8" />,
      kicker: "Para vecinos y vecinas",
      title: "Tótem ciudadano",
      desc: "La persona elige un profesional, ingresa su nombre y recibe su número de atención.",
      device: "Tablet del hall central",
      cls: "bg-naranja-500 hover:bg-naranja-400 text-cacao-950",
      iconCls: "bg-cacao-950/10 text-cacao-900",
      locked: settings.lockKiosk,
    },
    {
      route: "panel",
      icon: <DeskIcon className="w-8 h-8" />,
      kicker: "Para el equipo social",
      title: "Panel del profesional",
      desc: "Cada funcionario llama su siguiente número, registra la atención y ve sus estadísticas.",
      device: "PC de cada oficina",
      cls: "bg-cielo-700 hover:bg-cielo-600 text-paper",
      iconCls: "bg-paper/10 text-cielo-300",
    },
    {
      route: "board",
      icon: <ScreenIcon className="w-8 h-8" />,
      kicker: "Para la sala de espera",
      title: "Pantalla de llamados",
      desc: "Muestra en vivo quién se atiende en cada oficina y anuncia los nombres con voz.",
      device: "Televisor del hall",
      cls: "bg-cacao-800 hover:bg-cacao-700 text-paper",
      iconCls: "bg-durazno-200/15 text-durazno-200",
    },
    {
      route: "admin",
      icon: <GearIcon className="w-8 h-8" />,
      kicker: "Solo personal autorizado",
      title: "Administración",
      desc: "Edite profesionales y cargos, bloquee el tótem y configure la voz de llamados.",
      device: "Computador de coordinación",
      cls: "bg-white hover:bg-cielo-50 text-cacao-800 border-2 border-cacao-200 hover:border-cielo-400",
      iconCls: "bg-cielo-100 text-cielo-600",
    },
  ];

  return (
    <div className="min-h-screen lg:h-screen flex flex-col lg:flex-row bg-paper text-ink overflow-hidden">
      {/* ===== franja institucional ===== */}
      <aside className="relative lg:w-[42%] shrink-0 bg-cielo-900 text-paper overflow-hidden">
        <Contours className="absolute inset-x-0 bottom-0 h-72 w-full text-cielo-500" />
        <Dots className="absolute right-0 top-0 h-64 w-64 text-cielo-700" />
        <div className="anim-drift absolute -right-10 top-12 opacity-90">
          <MuniLogo className="w-64 h-64 rounded-full opacity-30" />
        </div>

        <div className="relative z-10 flex flex-col justify-between h-full min-h-[320px] p-8 lg:p-12">
          <div className="anim-rise flex items-center gap-4">
            <MuniLogo className="w-14 h-14" />
            <div>
              <p className="font-display font-bold text-2xl leading-tight">Municipalidad de Canela</p>
              <p className="text-xs font-semibold tracking-[0.24em] uppercase text-cielo-300">
                Dirección de Desarrollo Social
              </p>
            </div>
          </div>

          <div className="anim-rise py-8" style={{ animationDelay: "0.08s" }}>
            <p className="text-durazno-200 font-semibold text-sm tracking-[0.2em] uppercase">
              Canela Atiende · sistema de turnos
            </p>
            <h1 className="mt-3 font-display font-extrabold text-5xl lg:text-6xl leading-[1.02]">
              Una pantalla
              <br />
              para cada
              <br />
              <span className="text-durazno-200">dispositivo.</span>
            </h1>
            <p className="mt-4 max-w-md text-cielo-200 text-base leading-relaxed">
              Elija qué función cumplirá <strong className="text-paper">este</strong> aparato. La
              elección queda guardada: el tótem, los PC y el televisor abrirán siempre su propia
              pantalla.
            </p>
          </div>

          <div className="anim-rise flex items-end justify-between gap-6" style={{ animationDelay: "0.16s" }}>
            <div className="grid grid-cols-3 gap-5">
              <div>
                <p className="tnum font-display font-extrabold text-4xl text-durazno-200">{stats.totalServed}</p>
                <p className="text-xs text-cielo-300 font-medium mt-0.5">atendidos hoy</p>
              </div>
              <div>
                <p className="tnum font-display font-extrabold text-4xl text-paper">{stats.totalWaiting}</p>
                <p className="text-xs text-cielo-300 font-medium mt-0.5">en espera</p>
              </div>
              <div>
                <p className="tnum font-display font-extrabold text-4xl text-paper">{pros.length}</p>
                <p className="text-xs text-cielo-300 font-medium mt-0.5">profesionales</p>
              </div>
            </div>
            <LiveClock light />
          </div>
        </div>
      </aside>

      {/* ===== selector de pantalla ===== */}
      <main className="relative flex-1 flex flex-col justify-center p-8 lg:p-12 overflow-y-auto">
        <Dots className="absolute left-0 bottom-0 h-56 w-72 text-cielo-200/70" />

        <div className="relative max-w-2xl w-full mx-auto lg:mx-0">
          <p className="anim-rise inline-flex items-center gap-2 text-sm font-semibold text-cielo-600 tracking-wide">
            <ShieldIcon className="w-4 h-4" /> Configuración del dispositivo
          </p>
          <h2 className="anim-rise font-display font-extrabold text-3xl lg:text-4xl text-cacao-800 mt-1" style={{ animationDelay: "0.05s" }}>
            ¿Qué pantalla es este aparato?
          </h2>

          <div className="mt-7 grid sm:grid-cols-2 gap-4">
            {options.map((m, i) => (
              <button
                key={m.route}
                onClick={() => go(m.route)}
                className={`anim-rise group relative text-left rounded-xl p-5 shadow-[0_12px_30px_-18px_rgba(24,15,9,0.5)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-16px_rgba(24,15,9,0.55)] active:translate-y-0 active:scale-[0.98] ${m.cls}`}
                style={{ animationDelay: `${0.12 + i * 0.07}s` }}
              >
                {m.locked && (
                  <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-cacao-950/15 px-2.5 py-1 text-[11px] font-bold">
                    <LockIcon className="w-3.5 h-3.5" /> Bloqueado
                  </span>
                )}
                <span className={`inline-grid place-items-center w-14 h-14 rounded-lg ${m.iconCls} transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}>
                  {m.icon}
                </span>
                <span className="block text-[11px] font-bold tracking-[0.16em] uppercase opacity-70 mt-3">{m.kicker}</span>
                <span className="block font-display font-bold text-2xl leading-tight mt-0.5">{m.title}</span>
                <span className="block text-sm opacity-85 mt-1 leading-snug">{m.desc}</span>
                <span className="mt-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-75">
                  <ScreenIcon className="w-4 h-4" /> {m.device}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </button>
            ))}
          </div>

          <p className="anim-rise mt-6 text-sm text-cacao-400" style={{ animationDelay: "0.42s" }}>
            {settings.lockKiosk ? (
              <>
                <LockIcon className="inline w-4 h-4 mr-1 text-naranja-600" />
                El tótem ciudadano tiene la navegación <strong className="text-cacao-700">bloqueada</strong> por
                administración: el público no podrá saltar a otras pantallas.
              </>
            ) : (
              "Consejo: instale cada pantalla en su dispositivo y use «Administración» para bloquear el tótem."
            )}
          </p>
        </div>

        <p className="relative mt-8 text-xs text-cacao-300">
          Canela · Provincia de Choapa · Las cuatro pantallas comparten la misma cola en tiempo real.
        </p>
      </main>
    </div>
  );
}
