import { useEffect, useRef, useState } from "react";
import type { Route } from "../App";
import { pad3, proFrom } from "../lib/data";
import {
  computeStats,
  fullName,
  servingOf,
  updateSettings,
  usePros,
  useQueue,
  useSettings,
  waitingOf,
  type Ticket,
} from "../lib/store";
import { chime, describeVoice, speak, speakCall, stopSpeaking, ttsSupported } from "../lib/voice";
import {
  ArrowLeft,
  MicIcon,
  RoleIcon,
  SoundOffIcon,
  SoundOnIcon,
} from "../components/icons";
import { Contours, Dots, LiveClock, MuniMark } from "../components/ui";

export default function Board({ go }: { go: (r: Route) => void }) {
  const state = useQueue();
  const pros = usePros();
  const settings = useSettings();
  const [bellOn, setBellOn] = useState(true);
  const spoken = useRef<Set<string> | null>(null);

  /* marcar los llamados existentes al cargar (no re-anunciar al refrescar) */
  useEffect(() => {
    if (spoken.current === null) {
      spoken.current = new Set(
        state.tickets
          .filter((t) => t.status === "serving")
          .map((t) => `c-${t.id}-${t.called}`)
      );
      return;
    }
    for (const t of state.tickets) {
      if (t.status === "serving" && t.called) {
        const key = `c-${t.id}-${t.called}`;
        if (!spoken.current.has(key)) {
          spoken.current.add(key);
          announce(t, false);
        }
      }
      if (t.flash) {
        const key = `r-${t.id}-${t.flash}`;
        if (!spoken.current.has(key)) {
          spoken.current.add(key);
          announce(t, true);
        }
      }
    }
  });

  function announce(t: Ticket, isRecall: boolean) {
    if (bellOn) chime();
    if (settings.voiceEnabled && ttsSupported()) {
      const p = proFrom(pros, t.pro);
      speakCall(
        t.n,
        isRecall ? `${fullName(t)}, por segunda vez` : fullName(t),
        p.rol,
        p.office
      );
    }
  }

  const rows = pros.map((p) => ({
    pro: p,
    serving: servingOf(state, p.id),
    waiting: waitingOf(state, p.id),
  }));
  const stats = computeStats(state, pros);

  const voiceActive = settings.voiceEnabled && ttsSupported();

  return (
    <div className="h-screen flex flex-col bg-cacao-950 text-paper overflow-hidden relative">
      <Contours className="absolute inset-x-0 bottom-0 h-72 w-full text-cacao-800 pointer-events-none" />
      <Dots className="absolute right-0 top-0 h-72 w-96 text-cacao-800 pointer-events-none" />

      {/* encabezado */}
      <header className="relative z-10 flex items-center gap-5 px-6 lg:px-10 pt-5 pb-4">
        <button
          onClick={() => go("setup")}
          className="grid place-items-center w-11 h-11 rounded-lg border border-cacao-700 text-cacao-300 hover:text-durazno-200 hover:border-cacao-500 active:scale-95 transition-all shrink-0"
          aria-label="Cambiar pantalla"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <MuniMark className="w-12 h-12 shrink-0" />
        <div className="min-w-0">
          <h1 className="font-display font-extrabold text-2xl lg:text-3xl leading-tight truncate">
            Pantalla de llamados
          </h1>
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-cielo-300">
            Municipalidad de Canela · Desarrollo Social
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* voz */}
          <button
            onClick={() => {
              const next = !settings.voiceEnabled;
              updateSettings({ voiceEnabled: next });
              if (!next) stopSpeaking();
              else speak("Voz de llamados activada.");
            }}
            title={voiceActive ? `Voz femenina activa · ${describeVoice()}` : "Activar voz de llamados"}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm font-bold transition-all active:scale-95 ${
              voiceActive
                ? "bg-naranja-500 border-naranja-500 text-cacao-950"
                : "border-cacao-700 text-cacao-300 hover:border-cacao-500 hover:text-durazno-200"
            }`}
          >
            <MicIcon className="w-5 h-5" />
            <span className="hidden lg:inline">{voiceActive ? "Voz activa" : "Voz apagada"}</span>
          </button>
          {/* campana */}
          <button
            onClick={() => {
              setBellOn((b) => !b);
              if (!bellOn) chime();
            }}
            title="Campana de aviso"
            className={`grid place-items-center w-11 h-11 rounded-lg border transition-all active:scale-95 ${
              bellOn
                ? "border-naranja-500/60 text-naranja-400 bg-naranja-500/10"
                : "border-cacao-700 text-cacao-400"
            }`}
          >
            {bellOn ? <SoundOnIcon className="w-5 h-5" /> : <SoundOffIcon className="w-5 h-5" />}
          </button>
          <div className="hidden md:block ml-2">
            <LiveClock light big />
          </div>
        </div>
      </header>

      {/* grilla de oficinas */}
      <main className="relative z-10 flex-1 px-6 lg:px-10 pb-4 min-h-0 overflow-y-auto dark-scroll">
        <div className="min-h-full grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 auto-rows-fr gap-3 lg:gap-4">
          {rows.map(({ pro, serving, waiting }, i) => (
            <div
              key={pro.id}
              className={`relative rounded-xl border p-4 flex flex-col overflow-hidden transition-all duration-500 ${
                serving
                  ? "border-naranja-500 bg-cacao-800 shadow-[0_0_40px_-10px_rgba(244,126,47,0.45)]"
                  : "border-cacao-800 bg-cacao-900/80"
              }`}
            >
              {serving && (
                <span className="absolute top-0 inset-x-0 h-1 bg-naranja-500 anim-blink" />
              )}
              <div className="flex items-center gap-2.5">
                <span className={`grid place-items-center w-9 h-9 rounded-lg shrink-0 ${serving ? "bg-naranja-500 text-cacao-950" : "bg-cielo-800 text-cielo-300"}`}>
                  <RoleIcon icon={pro.icon} className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display font-bold text-base leading-tight truncate">{pro.short}</p>
                  <p className="text-[11px] text-cacao-300 truncate">{pro.office}</p>
                </div>
              </div>

              <div className="flex-1 grid place-items-center py-1">
                {serving ? (
                  <div key={serving.id} className="anim-pop text-center">
                    <p className="text-[10px] font-bold tracking-[0.28em] uppercase text-durazno-200">Atendiendo</p>
                    <p className="tnum font-display font-extrabold text-6xl xl:text-7xl leading-none text-naranja-400 mt-1">
                      {pad3(serving.n)}
                    </p>
                    <p className="mt-1.5 font-semibold text-paper text-sm xl:text-base truncate max-w-full">
                      {serving.name} {serving.last.charAt(0)}.
                    </p>
                  </div>
                ) : (
                  <p className="text-cacao-500 font-display font-bold text-lg">Libre</p>
                )}
              </div>

              <div className="h-10">
                {waiting.length > 0 ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cacao-400 shrink-0">Próx.</span>
                    <div className="flex gap-1.5 overflow-hidden">
                      {waiting.slice(0, 3).map((t, j) => (
                        <span
                          key={t.id}
                          className={`tnum font-display font-bold text-sm px-2 py-0.5 rounded-md anim-rise ${
                            j === 0 ? "bg-cielo-800 text-cielo-300" : "bg-cacao-800 text-cacao-300"
                          }`}
                          style={{ animationDelay: `${i * 0.03}s` }}
                        >
                          {pad3(t.n)}
                        </span>
                      ))}
                      {waiting.length > 3 && (
                        <span className="tnum text-xs text-cacao-400 self-center">+{waiting.length - 3}</span>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-cacao-600 italic">Sin números en espera</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* pie */}
      <footer className="relative z-10 border-t border-cacao-800 bg-cacao-900/90">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-3 flex items-center gap-6 text-sm">
          <p className="font-display font-bold text-durazno-200">Resumen del día</p>
          <p className="tnum text-paper"><strong className="text-naranja-400">{stats.totalServed}</strong> atendidos</p>
          <p className="tnum text-paper"><strong className="text-cielo-300">{stats.totalWaiting}</strong> en espera</p>
          <p className="tnum text-paper hidden sm:block"><strong className="text-durazno-200">{stats.totalServing}</strong> en atención</p>
          <p className="ml-auto text-cacao-400 hidden md:block">
            {voiceActive
              ? `Anunciando con voz: ${describeVoice()}`
              : ttsSupported()
                ? "Voz desactivada — actívela con el botón «Voz»"
                : "Este navegador no dispone de síntesis de voz"}
          </p>
        </div>
      </footer>
    </div>
  );
}
