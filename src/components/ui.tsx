import { useEffect, useState } from "react";

/* reloj que se actualiza solo */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/* marca de la municipalidad: sol sobre los cerros de Canela */
export function MuniMark({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="32" cy="25" r="8.5" fill="currentColor" opacity="0.9" />
      <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <path d="M32 9v4M45.5 14.5l-2.8 2.8M18.5 14.5l2.8 2.8M49 27h-4M15 27h4" />
      </g>
      <path d="M8 44l11-9 8 6 9-8 12 10v1H8Z" fill="currentColor" opacity="0.85" />
      <path d="M14 50c6-3 12-3 18 0s12 3 18 0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function MuniWordmark({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <MuniMark className={`w-11 h-11 ${light ? "text-sun-400" : "text-pine-700"}`} />
      <div className="leading-tight">
        <p className={`font-display font-bold text-lg ${light ? "text-paper" : "text-pine-900"}`}>
          Municipalidad de Canela
        </p>
        <p className={`text-[11px] font-semibold tracking-[0.22em] uppercase ${light ? "text-pine-200" : "text-pine-500"}`}>
          Dirección de Desarrollo Social
        </p>
      </div>
    </div>
  );
}

/* reloj grande en vivo */
export function LiveClock({ light = false, big = false }: { light?: boolean; big?: boolean }) {
  const now = useNow(1000);
  const d = new Date(now);
  const time = d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const date = d
    .toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    .replace(/^./, (c) => c.toUpperCase());
  return (
    <div className={big ? "text-right" : "text-right"}>
      <p className={`tnum font-display font-extrabold leading-none ${big ? "text-6xl" : "text-3xl"} ${light ? "text-paper" : "text-pine-900"}`}>
        {time}
      </p>
      <p className={`mt-1 text-sm font-medium ${light ? "text-pine-200" : "text-pine-500"}`}>{date}</p>
    </div>
  );
}

/* cerros en contorno, fondo ambiental */
export function Contours({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 400" preserveAspectRatio="none" className={className} aria-hidden>
      <g fill="none" strokeWidth="1.6" strokeLinecap="round">
        <path d="M-20 330 Q 180 210 380 290 T 780 270 T 1220 310" stroke="currentColor" opacity="0.35" />
        <path d="M-20 360 Q 200 260 400 330 T 820 310 T 1220 350" stroke="currentColor" opacity="0.25" />
        <path d="M-20 290 Q 160 170 360 250 T 740 230 T 1220 280" stroke="currentColor" opacity="0.2" />
        <path d="M-20 250 Q 220 140 430 210 T 860 190 T 1220 240" stroke="currentColor" opacity="0.13" />
        <path d="M-20 210 Q 260 110 480 170 T 900 150 T 1220 200" stroke="currentColor" opacity="0.08" />
      </g>
    </svg>
  );
}

/* puntos de textura ambiental */
export function Dots({ className = "" }: { className?: string }) {
  return (
    <svg className={className} aria-hidden>
      <defs>
        <pattern id="dotgrid" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dotgrid)" />
    </svg>
  );
}

export function StatusBadge({ status }: { status: "waiting" | "serving" | "done" | "missed" }) {
  const map = {
    waiting: { label: "En espera", cls: "bg-sun-100 text-sun-700 border-sun-300", dot: "bg-sun-500" },
    serving: { label: "Atendiendo", cls: "bg-pine-100 text-pine-700 border-pine-300", dot: "bg-pine-500 anim-blink" },
    done: { label: "Atendido", cls: "bg-pine-50 text-pine-600 border-pine-200", dot: "bg-pine-400" },
    missed: { label: "No asistió", cls: "bg-clay-100 text-clay-700 border-clay-500/40", dot: "bg-clay-500" },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${map.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${map.dot}`} />
      {map.label}
    </span>
  );
}
