import { useEffect, useState, type ReactNode } from "react";
import { GearIcon } from "./icons";

/* ---------- tiempo ---------- */

export function useNow(interval = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

export function LiveClock({ light = false, big = false }: { light?: boolean; big?: boolean }) {
  const now = useNow(1000);
  const d = new Date(now);
  return (
    <div className={`text-right ${light ? "text-durazno-200" : "text-cacao-700"}`}>
      <p className={`tnum font-display font-extrabold leading-none ${big ? "text-3xl" : "text-2xl"}`}>
        {d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}
        <span className={`text-sm font-bold align-top ml-1 ${light ? "text-cielo-300" : "text-naranja-600"}`}>
          {d.toLocaleTimeString("es-CL", { second: "2-digit" }).slice(-2)}
        </span>
      </p>
      <p className={`text-[11px] font-semibold uppercase tracking-wider mt-1 ${light ? "text-cacao-300" : "text-cacao-400"}`}>
        {d.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" })}
      </p>
    </div>
  );
}

/* ---------- marca ---------- */

/** Logotipo municipal (www.canela.cl): imagen oficial con fallback vectorial */
export const LOGO_PATH = "/images/logo-canela.svg";
export const logoAbsoluteUrl = () => `${window.location.origin}${LOGO_PATH}`;

export function MuniLogo({ className = "w-12 h-12" }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <MuniMark className={className} />
  ) : (
    <img
      src={LOGO_PATH}
      alt="Logotipo de la Ilustre Municipalidad de Canela"
      className={`${className} rounded-full shrink-0 select-none bg-white`}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

export function MuniMark({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <clipPath id="mm-clip">
          <rect x="2" y="2" width="60" height="60" rx="15" />
        </clipPath>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="15" fill="#123e64" />
      <g clipPath="url(#mm-clip)">
        <circle cx="32" cy="23" r="8" fill="#f47e2f" />
        <g stroke="#f9c995" strokeWidth="2.4" strokeLinecap="round">
          <path d="M32 8.5v3.2M44.2 13.5l-2.3 2.3M19.8 13.5l2.3 2.3M47.5 23h-3.2M16.5 23h3.2" />
        </g>
        <path d="M2 47 20 30l15 13 11-9 16 13v17H2V47Z" fill="#3f2a1d" />
        <path d="M2 55l15-11 14 9 14-8 17 11v8H2v-9Z" fill="#523626" />
        <path d="M2 60q14-4 30 0t30-1v5H2v-4Z" fill="#9cd9f7" />
      </g>
      <rect x="2" y="2" width="60" height="60" rx="15" fill="none" stroke="#2178bf" strokeWidth="1.6" />
    </svg>
  );
}

export function MuniWordmark({ light = false, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <MuniLogo className="w-11 h-11" />
      <div className="leading-tight min-w-0">
        <p className={`font-display font-extrabold text-lg truncate ${light ? "text-paper" : "text-cacao-800"}`}>
          Municipalidad de Canela
        </p>
        <p className={`text-[11px] font-bold tracking-[0.18em] uppercase truncate ${light ? "text-cielo-300" : "text-cielo-600"}`}>
          Desarrollo Social
        </p>
      </div>
      {onClick && (
        <button
          onClick={onClick}
          title="Configuración de pantalla"
          className={`ml-2 grid place-items-center w-9 h-9 rounded-lg border transition-all active:scale-90 shrink-0 ${
            light
              ? "border-cacao-600 text-cacao-300 hover:text-durazno-200 hover:border-cacao-400"
              : "border-cacao-200 text-cacao-400 hover:text-cielo-600 hover:border-cielo-300"
          }`}
        >
          <GearIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

/* ---------- decorativos ---------- */

export function Contours({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 300" preserveAspectRatio="none" className={className} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M-10 260 Q 140 150 300 220 T 610 200 T 820 240" />
        <path d="M-10 225 Q 150 120 310 185 T 620 165 T 820 205" opacity=".75" />
        <path d="M-10 190 Q 160 90 320 150 T 630 130 T 820 170" opacity=".55" />
        <path d="M-10 155 Q 170 60 330 115 T 640 95 T 820 135" opacity=".4" />
        <path d="M-10 120 Q 180 30 340 80 T 650 62 T 820 100" opacity=".28" />
      </g>
    </svg>
  );
}

export function Dots({ className = "" }: { className?: string }) {
  return (
    <svg className={className} aria-hidden>
      <defs>
        <pattern id="dotgrid" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="2" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dotgrid)" />
    </svg>
  );
}

/* ---------- controles ---------- */

export function Switch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-14 h-8 rounded-full transition-colors duration-300 shrink-0 ${
        checked ? "bg-exito-500" : "bg-cacao-200"
      }`}
    >
      <span
        className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all duration-300 ${
          checked ? "left-7" : "left-1"
        }`}
      />
    </button>
  );
}

export function SettingRow({
  icon,
  title,
  desc,
  checked,
  onChange,
}: {
  icon: ReactNode;
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-xl border-2 p-4 transition-colors duration-300 ${
        checked ? "border-exito-500/40 bg-exito-100/40" : "border-cacao-100 bg-white"
      }`}
    >
      <span
        className={`grid place-items-center w-12 h-12 rounded-lg shrink-0 transition-colors ${
          checked ? "bg-exito-500 text-white" : "bg-cielo-100 text-cielo-600"
        }`}
      >
        {icon}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-display font-bold text-cacao-800 leading-tight">{title}</p>
        <p className="text-sm text-cacao-400 mt-0.5">{desc}</p>
      </div>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}
