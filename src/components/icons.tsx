interface IconProps {
  className?: string;
  strokeWidth?: number;
}

const base = (className?: string) => className ?? "w-6 h-6";

/* ============ role icons (dibujados a mano, trazo) ============ */

export function RoleIcon({ icon, className, strokeWidth = 1.7 }: IconProps & { icon: string }) {
  const p = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const c = base(className);
  switch (icon) {
    case "hands": // dos personas + corazón
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <circle cx="8" cy="6.5" r="2.6" />
          <path d="M3.5 19c.4-3.4 2.1-5.3 4.5-5.3S12 15.6 12.4 19" />
          <circle cx="16.5" cy="7.5" r="2.2" />
          <path d="M13.6 19c.3-2.8 1.4-4.4 2.9-4.4 1.6 0 2.8 1.6 3.1 4.4" />
          <path d="M12 4.6c.5-1.3 2.4-1.4 3-.2.5-1.2 2.4-1.1 3 .2.5 1.1-.5 2.3-3 3.7-2.5-1.4-3.5-2.6-3-3.7Z" strokeWidth={1.4} />
        </svg>
      );
    case "registry": // casa + check en tabla
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <path d="M4 8.2 12 3l8 5.2" />
          <path d="M6 10v10h12V10" />
          <path d="M9 14.5l2.2 2.2 4-4.4" />
        </svg>
      );
    case "mind": // perfil + onda de calma
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <path d="M9.5 3.5A6.5 6.5 0 0 1 16 10c0 1.2-.3 2-.3 2l1.8 2.6c.3.5 0 1-.6 1H16v2.2c0 .9-.7 1.7-1.6 1.7h-1.9V21" />
          <path d="M9.5 3.5A6.4 6.4 0 0 0 4 9.9c0 1.5.5 2.4.5 3.4l-.9 2.2c-.2.5.1 1 .7 1H5.5V19c0 .9.7 1.6 1.6 1.6h1.4V21" />
          <path d="M8.5 12h2l1-1.8 1.6 3.4 1-1.6h1.4" />
        </svg>
      );
    case "scale": // balanza
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <path d="M12 4v16M8 20h8" />
          <path d="M4 7h16" />
          <path d="M6.5 7 4 12.5a2.8 2.8 0 0 0 5 0L6.5 7ZM17.5 7 15 12.5a2.8 2.8 0 0 0 5 0L17.5 7Z" />
          <circle cx="12" cy="4" r="1.1" />
        </svg>
      );
    case "home": // casa + llave
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <path d="M3.5 10 12 3.5 20.5 10" />
          <path d="M5.5 11.5V20h13v-8.5" />
          <circle cx="10.5" cy="15" r="1.9" />
          <path d="M12.2 16.3 15 19M13.8 17.6l1.1-1.1" />
        </svg>
      );
    case "elder": // persona con bastón + corazón
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <circle cx="10" cy="5" r="2.2" />
          <path d="M10 7.5v6l-2.5 7M10 13.5l3 2 1.5 5" />
          <path d="M10 9.5c1.8 0 3 .8 3.6 2.3" />
          <path d="M17 6.5v10c0 1.2.8 2 2 2" />
          <path d="M5.4 13.2c.5-1 2-1 2.4.1.4-1.1 2-1.1 2.4-.1.4.9-.4 1.9-2.4 3-2-1.1-2.8-2.1-2.4-3Z" strokeWidth={1.4} />
        </svg>
      );
    case "access": // silla de ruedas
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <circle cx="11" cy="4.5" r="1.9" />
          <path d="M11 7v5.5h5.5l2 5.5" />
          <path d="M11 9.5h4" />
          <path d="M13.4 14.5a4.6 4.6 0 1 1-5.7-4.5" />
        </svg>
      );
    case "coins": // monedas + documento
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <path d="M14 3.5h6v9" />
          <path d="M20 3.5 14 9.5" />
          <ellipse cx="8.5" cy="9" rx="5" ry="2.4" />
          <path d="M3.5 9v4c0 1.3 2.2 2.4 5 2.4s5-1.1 5-2.4V9" />
          <path d="M3.5 13v4c0 1.3 2.2 2.4 5 2.4s5-1.1 5-2.4v-4" />
        </svg>
      );
    case "woman": // símbolo + flor
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <circle cx="12" cy="8" r="4.5" />
          <path d="M12 12.5V21M8.8 17.5h6.4" />
          <path d="M12 3.5c.8 1 .8 2 0 3-.8-1-.8-2 0-3ZM15.7 5.6c-1.3.2-2 1-2.2 2.2 1.2-.2 2-1 2.2-2.2ZM8.3 5.6c.2 1.2 1 2 2.2 2.2-.2-1.2-1-2-2.2-2.2Z" strokeWidth={1.3} />
        </svg>
      );
    case "spark": // chispa juvenil
      return (
        <svg viewBox="0 0 24 24" className={c} {...p}>
          <path d="M12 3.5 13.8 9l5.7.2-4.6 3.4 1.7 5.6L12 14.8l-4.6 3.4 1.7-5.6-4.6-3.4L10.2 9 12 3.5Z" />
          <path d="M12 8.5v3.5l2.6 1.8" strokeWidth={1.3} />
        </svg>
      );
    default:
      return null;
  }
}

/* ============ UI icons ============ */

export const ArrowLeft = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const ArrowRight = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const TicketIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v2a2.5 2.5 0 0 0 0 5v2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5v-2a2.5 2.5 0 0 0 0-5v-2Z" />
    <path d="M14 6v2.2M14 11v2M14 15.8V18" strokeDasharray="0.1 3.4" />
  </svg>
);

export const ScreenIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4.5" width="18" height="12.5" rx="1.5" />
    <path d="M12 17v3.5M8 20.5h8" />
    <path d="M7 13.5c1.5-2.5 2.5-2.5 4 0s2.5 2.5 4 0" />
  </svg>
);

export const DeskIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10h18M5 10v9M19 10v9M5 14h6v5" />
    <path d="M8.5 10V7.8A1.8 1.8 0 0 1 10.3 6h3.4a1.8 1.8 0 0 1 1.8 1.8V10" />
  </svg>
);

export const BellIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9.8a6 6 0 0 1 12 0c0 4 1.5 5.4 1.5 5.4h-15S6 13.8 6 9.8Z" />
    <path d="M10.2 18.5a2 2 0 0 0 3.6 0" />
  </svg>
);

export const CheckIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="m4.5 12.5 5 5L19.5 7" />
  </svg>
);

export const XIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const RedoIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 11a8 8 0 1 0-2.3 6.3" />
    <path d="M20 5v6h-6" />
  </svg>
);

export const SoundOnIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" />
  </svg>
);

export const SoundOffIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z" />
    <path d="m15.5 9.5 5 5M20.5 9.5l-5 5" />
  </svg>
);

export const ClockIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const PeopleIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="8" r="3" />
    <path d="M3.5 19.5c.5-3.6 2.6-5.6 5.5-5.6s5 2 5.5 5.6" />
    <path d="M15.5 5.4a3 3 0 0 1 0 5.2M17.6 14.2c1.7.9 2.7 2.6 3 5.3" />
  </svg>
);

export const ChartIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4v16h16" />
    <path d="M8.5 16v-5M13 16V7.5M17.5 16v-3" strokeWidth={2.4} />
  </svg>
);

export const HandTapIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.5 11.5V5.8a1.8 1.8 0 0 1 3.6 0v5" />
    <path d="M13.1 11.2a1.7 1.7 0 0 1 3.3.6v.7a1.6 1.6 0 0 1 3.1.8c0 3.6-.6 5.4-1.6 6.7-.9 1.1-2.2 1.7-4.2 1.7-3.3 0-4.4-1.2-6.3-4.3-.6-1-.4-2 .4-2.5.8-.6 1.8-.3 2.4.5l1 1.4" />
    <path d="M6.4 6.2a4.6 4.6 0 0 1 4.6-3.7M5.6 9.3a4.4 4.4 0 0 1-.6-2" opacity=".55" />
  </svg>
);

export const PencilIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 20h4.5L19.8 8.7a2.1 2.1 0 0 0 0-3L18.3 4.2a2.1 2.1 0 0 0-3 0L4 15.5V20Z" />
    <path d="m14 6.5 3.5 3.5" />
  </svg>
);

export const TrashIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 6.5h15M9.5 6V4.5A1.5 1.5 0 0 1 11 3h2a1.5 1.5 0 0 1 1.5 1.5V6" />
    <path d="M6.5 6.5 7.4 19a2 2 0 0 0 2 1.9h5.2a2 2 0 0 0 2-1.9l.9-12.5" />
    <path d="M10 10.5v6M14 10.5v6" />
  </svg>
);

export const PlusIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={2.3} strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const GearIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" />
  </svg>
);

export const LockIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="10.5" width="14" height="10" rx="2" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    <circle cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const MicIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" />
  </svg>
);

export const ShieldIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3.5 5 6v5.5c0 4.4 2.9 7.4 7 9 4.1-1.6 7-4.6 7-9V6l-7-2.5Z" />
    <path d="m9 11.8 2.2 2.2 4-4.3" />
  </svg>
);
