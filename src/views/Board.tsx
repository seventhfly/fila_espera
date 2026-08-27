import { useEffect, useRef, useState } from "react";
import { PROFESSIONALS, pad3 } from "../lib/data";
import { fullName, servingOf, useQueue, waitingOf } from "../lib/store";
import { RoleIcon, SoundOffIcon, SoundOnIcon, ArrowLeft } from "../components/icons";
import { Contours, LiveClock, MuniMark } from "../components/ui";

/* campana de dos tonos vía WebAudio */
let audioCtx: AudioContext | null = null;
function chime() {
  try {
    const Ctx: typeof AudioContext =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = audioCtx ?? new Ctx();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    const t = audioCtx.currentTime;
    [
      [587.33, 0],
      [880, 0.16],
      [1174.66, 0.32],
    ].forEach(([freq, delay]) => {
      const osc = audioCtx!.createOscillator();
      const gain = audioCtx!.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.22, t + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.5);
      osc.connect(gain).connect(audioCtx!.destination);
      osc.start(t + delay);
      osc.stop(t + delay + 0.55);
    });
  } catch {
    /* sin audio disponible */
  }
}

export default function Board({ back }: { back: () => void }) {
  const state = useQueue();
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const rows = PROFESSIONALS.map((p) => ({
    pro: p,
    serving: servingOf(state, p.id),
    waiting: waitingOf(state, p.id),
  }));

  /* último evento de llamado (called o flash de re-llamado) */
  const latest = rows.reduce((acc, r) => {
    const ts = r.serving ? Math.max(r.serving.called ?? 0, r.serving.flash ?? 0) : 0;
    return ts > acc ? ts : acc;
  }, 0);

  const lastRef = useRef<number>(latest);
  useEffect(() => {
    if (latest > lastRef.current && !mutedRef.current) chime();
    lastRef.current = latest;
  }, [latest]);

  /* los navegadores exigen un gesto para habilitar audio:
     el primer toque en la pantalla desbloquea la campana */
  useEffect(() => {
    const unlock = () => {
      try {
        const Ctx: typeof AudioContext =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtx = audioCtx ?? new Ctx();
        if (audioCtx.state === "suspended") void audioCtx.resume();
      } catch {
        /* sin audio */
      }
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  const latestPro = rows.find((r) => {
    const ts = r.serving ? Math.max(r.serving.called ?? 0, r.serving.flash ?? 0) : 0;
    return ts === latest && latest > 0;
  });

  return (
    <div className="min-h-screen bg-pine-950 text-paper flex flex-col dark-scroll relative overflow-hidden">
      <Contours className="absolute inset-x-0 bottom-0 h-72 w-full text-pine-700" />

      {/* barra superior */}
      <header className="relative z-10 flex items-center justify-between gap-4 px-6 lg:px-10 py-4 border-b border-pine-800">
        <div className="flex items-center gap-4">
          <button
            onClick={back}
            className="grid place-items-center w-12 h-12 rounded-lg border border-pine-700 bg-pine-900 text-pine-200 hover:bg-pine-800 active:scale-95 transition-all"
            aria-label="Volver"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <MuniMark className="w-11 h-11 text-sun-400" />
          <div className="leading-tight">
            <p className="font-display font-extrabold text-2xl tracking-wide">Pantalla de llamados</p>
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-pine-300">
              Desarrollo Social · Municipalidad de Canela
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMuted((m) => !m)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-bold transition-all active:scale-95 ${
              muted
                ? "border-clay-500/60 text-clay-100 bg-clay-500/10 hover:bg-clay-500/20"
                : "border-pine-700 text-pine-200 bg-pine-900 hover:bg-pine-800"
            }`}
          >
            {muted ? <SoundOffIcon className="w-5 h-5" /> : <SoundOnIcon className="w-5 h-5 text-sun-400" />}
            {muted ? "Sonido apagado" : "Sonoro activo"}
          </button>
          <LiveClock light />
        </div>
      </header>

      {/* pizarra */}
      <main className="relative z-10 flex-1 px-6 lg:px-10 py-6">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 lg:gap-4">
          {rows.map(({ pro, serving, waiting }) => {
            const isLatest = latestPro?.pro.id === pro.id;
            return (
              <div
                key={pro.id}
                className={`relative rounded-xl border p-4 flex flex-col min-h-[210px] transition-all duration-500 ${
                  isLatest
                    ? "anim-ring border-sun-500 bg-pine-900"
                    : serving
                    ? "border-pine-700 bg-pine-900/80"
                    : "border-pine-800 bg-pine-900/40"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`w-9 h-9 rounded-lg grid place-items-center shrink-0 ${serving ? "bg-sun-500 text-pine-950" : "bg-pine-800 text-pine-300"}`}>
                    <RoleIcon icon={pro.icon} className="w-5 h-5" strokeWidth={1.9} />
                  </span>
                  <p className="font-display font-bold text-sm leading-tight text-pine-100">{pro.short}</p>
                  {serving && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-sun-400 anim-blink shrink-0" />
                  )}
                </div>

                {serving ? (
                  <div className="mt-2 flex-1 flex flex-col justify-center" key={serving.id}>
                    <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-pine-300">Atendiendo</p>
                    <p className={`tnum font-display font-extrabold leading-none ${isLatest ? "text-sun-400 anim-pop" : "text-paper"} text-6xl lg:text-7xl mt-1`}>
                      {pad3(serving.n)}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-pine-200 truncate">{fullName(serving)}</p>
                  </div>
                ) : (
                  <div className="mt-2 flex-1 flex flex-col justify-center">
                    <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-pine-400">Oficina</p>
                    <p className="font-display font-bold text-2xl text-pine-500 leading-tight mt-1">
                      Sin llamado
                      <br />
                      en curso
                    </p>
                  </div>
                )}

                <div className="pt-2 border-t border-pine-800">
                  <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-pine-400">Próximos</p>
                  {waiting.length === 0 ? (
                    <p className="mt-0.5 text-sm text-pine-500 font-medium">— sin espera</p>
                  ) : (
                    <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                      {waiting.slice(0, 3).map((t, i) => (
                        <span
                          key={t.id}
                          className={`tnum font-display font-bold text-sm rounded-md px-2 py-0.5 ${
                            i === 0 ? "bg-sun-500/20 text-sun-300 border border-sun-500/40" : "bg-pine-800 text-pine-200"
                          }`}
                        >
                          {pad3(t.n)}
                        </span>
                      ))}
                      {waiting.length > 3 && (
                        <span className="text-xs text-pine-400 font-semibold">+{waiting.length - 3}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="relative z-10 px-6 lg:px-10 py-3 border-t border-pine-800 flex items-center justify-between text-xs text-pine-400">
        <p>Espere su número sentado: cuando aparezca en pantalla, diríjase a la oficina indicada.</p>
        <p className="tnum font-bold text-pine-300">
          {state.tickets.filter((t) => t.status === "done").length} vecinos atendidos hoy
        </p>
      </footer>
    </div>
  );
}
