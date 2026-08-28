import { useSyncExternalStore } from "react";
import {
  DEFAULT_PROFESSIONALS,
  type Professional,
  proFrom,
} from "./data";

/* ================= tipos ================= */

export type TicketStatus = "waiting" | "serving" | "done" | "missed";

export interface Ticket {
  id: string;
  n: number;
  name: string;
  last: string;
  pro: string;
  status: TicketStatus;
  created: number;
  called?: number;
  finished?: number;
  flash?: number;
}

export interface DayState {
  day: string;
  next: number;
  tickets: Ticket[];
}

export interface Settings {
  lockKiosk: boolean;
  voiceEnabled: boolean;
}

/* ================= fábrica de stores sincronizados ================= */

interface SyncedStore<T> {
  get: () => T;
  set: (updater: (prev: T) => T) => void;
  use: () => T;
}

function synced<T>(opts: {
  key: string;
  channel: string;
  seed: () => T;
  migrate: (raw: unknown) => T | null;
}): SyncedStore<T> {
  let state: T = (() => {
    try {
      const raw = localStorage.getItem(opts.key);
      if (raw) {
        const m = opts.migrate(JSON.parse(raw));
        if (m !== null) return m;
      }
    } catch {
      /* datos corruptos */
    }
    return opts.seed();
  })();

  const listeners = new Set<() => void>();
  let bc: BroadcastChannel | null = null;
  try {
    bc = new BroadcastChannel(opts.channel);
    bc.onmessage = (e: MessageEvent) => {
      const m = opts.migrate(e.data);
      if (m !== null) {
        state = m;
        emit();
      }
    };
  } catch {
    bc = null;
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => {
      if (e.key === opts.key && e.newValue) {
        try {
          const m = opts.migrate(JSON.parse(e.newValue));
          if (m !== null) {
            state = m;
            emit();
          }
        } catch {
          /* ignorar */
        }
      }
    });
  }

  function emit() {
    listeners.forEach((l) => l());
  }

  function set(updater: (prev: T) => T) {
    state = updater(state);
    try {
      localStorage.setItem(opts.key, JSON.stringify(state));
    } catch {
      /* sin espacio */
    }
    emit();
    try {
      bc?.postMessage(state);
    } catch {
      /* canal cerrado */
    }
  }

  function use(): T {
    return useSyncExternalStore(
      (cb) => {
        listeners.add(cb);
        return () => {
          listeners.delete(cb);
        };
      },
      () => state
    );
  }

  return { get: () => state, set, use };
}

/* ================= cola del día ================= */

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const freshDay = (): DayState => ({ day: todayStr(), next: 1, tickets: [] });

const isValidTicket = (t: Ticket) =>
  t && typeof t.id === "string" && typeof t.n === "number" && typeof t.pro === "string";

const queueStore = synced<DayState>({
  key: "muni-canela-queue-v2",
  channel: "muni-canela-queue",
  seed: freshDay,
  migrate: (raw) => {
    const s = raw as DayState;
    if (s && s.day === todayStr() && Array.isArray(s.tickets) && s.tickets.every(isValidTicket)) {
      return s;
    }
    return freshDay();
  },
});

export const useQueue = () => queueStore.use();

/* ================= profesionales (editables desde administración) ================= */

const isValidPro = (p: Professional) =>
  p && typeof p.id === "string" && typeof p.rol === "string" && typeof p.nombre === "string";

const prosStore = synced<Professional[]>({
  key: "muni-canela-pros-v2",
  channel: "muni-canela-pros",
  seed: () => DEFAULT_PROFESSIONALS,
  migrate: (raw) =>
    Array.isArray(raw) && raw.length > 0 && raw.every(isValidPro)
      ? (raw as Professional[])
      : null,
});

export const usePros = () => prosStore.use();

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40) || "puesto";

export function addPro(data: Omit<Professional, "id">): Professional {
  let id = slug(data.rol);
  while (prosStore.get().some((p) => p.id === id)) id += "-2";
  const pro: Professional = { ...data, id };
  prosStore.set((prev) => [...prev, pro]);
  return pro;
}

export function updatePro(id: string, patch: Omit<Professional, "id">) {
  prosStore.set((prev) => prev.map((p) => (p.id === id ? { ...patch, id } : p)));
}

export function deletePro(id: string): { ok: boolean; error?: string } {
  const activos = queueStore
    .get()
    .tickets.filter((t) => t.pro === id && (t.status === "waiting" || t.status === "serving"));
  if (activos.length > 0) {
    return {
      ok: false,
      error: `No se puede eliminar: hay ${activos.length} ${activos.length === 1 ? "persona" : "personas"} en la cola de este puesto. Atiéndalas o finalícelas primero.`,
    };
  }
  prosStore.set((prev) => prev.filter((p) => p.id !== id));
  return { ok: true };
}

export const nextOffice = () => {
  const nums = prosStore
    .get()
    .map((p) => parseInt(p.office.replace(/\D/g, ""), 10))
    .filter((n) => !isNaN(n));
  return `Oficina ${nums.length ? Math.max(...nums) + 1 : 1}`;
};

/* ================= ajustes (bloqueo de tótem, voz) ================= */

const defaultSettings = (): Settings => ({ lockKiosk: false, voiceEnabled: true });

const settingsStore = synced<Settings>({
  key: "muni-canela-settings-v2",
  channel: "muni-canela-settings",
  seed: defaultSettings,
  migrate: (raw) => {
    const s = raw as Partial<Settings>;
    if (s && typeof s === "object") {
      return { ...defaultSettings(), ...s };
    }
    return null;
  },
});

export const useSettings = () => settingsStore.use();
export const updateSettings = (patch: Partial<Settings>) =>
  settingsStore.set((prev) => ({ ...prev, ...patch }));

/* ================= acciones de la cola ================= */

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function takeTicket(pro: string, name: string, last: string): Ticket {
  const s = queueStore.get();
  const t: Ticket = {
    id: uid(),
    n: s.next,
    name: name.trim(),
    last: last.trim(),
    pro,
    status: "waiting",
    created: Date.now(),
  };
  queueStore.set((prev) => ({ ...prev, next: prev.next + 1, tickets: [...prev.tickets, t] }));
  return t;
}

export function callNext(pro: string): Ticket | null {
  const s = queueStore.get();
  const already = s.tickets.find((t) => t.pro === pro && t.status === "serving");
  if (already) return already;
  const next = s.tickets
    .filter((t) => t.pro === pro && t.status === "waiting")
    .sort((a, b) => a.n - b.n)[0];
  if (!next) return null;
  queueStore.set((prev) => ({
    ...prev,
    tickets: prev.tickets.map((t) =>
      t.id === next.id ? { ...t, status: "serving" as const, called: Date.now() } : t
    ),
  }));
  return { ...next, status: "serving", called: Date.now() };
}

export function recall(id: string) {
  queueStore.set((prev) => ({
    ...prev,
    tickets: prev.tickets.map((t) => (t.id === id ? { ...t, flash: Date.now() } : t)),
  }));
}

export function finishTicket(id: string) {
  queueStore.set((prev) => ({
    ...prev,
    tickets: prev.tickets.map((t) =>
      t.id === id ? { ...t, status: "done" as const, finished: Date.now() } : t
    ),
  }));
}

export function missTicket(id: string) {
  queueStore.set((prev) => ({
    ...prev,
    tickets: prev.tickets.map((t) =>
      t.id === id ? { ...t, status: "missed" as const, finished: Date.now() } : t
    ),
  }));
}

export function resetDay() {
  queueStore.set(() => freshDay());
}

/* ================= selectores y estadísticas ================= */

export const waitingOf = (s: DayState, pro: string) =>
  s.tickets.filter((t) => t.pro === pro && t.status === "waiting").sort((a, b) => a.n - b.n);

export const servingOf = (s: DayState, pro: string) =>
  s.tickets.find((t) => t.pro === pro && t.status === "serving") ?? null;

export interface ProStats {
  pro: string;
  waiting: number;
  serving: number;
  served: number;
  missed: number;
  avgWaitMin: number | null;
  avgServeMin: number | null;
  lastNumber: number | null;
}

export interface GlobalStats {
  perPro: ProStats[];
  totalWaiting: number;
  totalServing: number;
  totalServed: number;
  totalMissed: number;
  totalTickets: number;
  avgServeMin: number | null;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function computeStats(s: DayState, pros: Professional[]): GlobalStats {
  const perPro: ProStats[] = pros.map((p) => {
    const mine = s.tickets.filter((t) => t.pro === p.id);
    const done = mine.filter((t) => t.status === "done");
    const missed = mine.filter((t) => t.status === "missed");
    const waits = done.filter((t) => t.called).map((t) => (t.called! - t.created) / 60000);
    const serves = done
      .filter((t) => t.called && t.finished)
      .map((t) => (t.finished! - t.called!) / 60000);
    const last = done.length ? done[done.length - 1].n : null;
    return {
      pro: p.id,
      waiting: mine.filter((t) => t.status === "waiting").length,
      serving: mine.filter((t) => t.status === "serving").length,
      served: done.length,
      missed: missed.length,
      avgWaitMin: avg(waits),
      avgServeMin: avg(serves),
      lastNumber: last,
    };
  });

  const allDone = s.tickets.filter((t) => t.status === "done");
  const serves = allDone
    .filter((t) => t.called && t.finished)
    .map((t) => (t.finished! - t.called!) / 60000);

  return {
    perPro,
    totalWaiting: s.tickets.filter((t) => t.status === "waiting").length,
    totalServing: s.tickets.filter((t) => t.status === "serving").length,
    totalServed: allDone.length,
    totalMissed: s.tickets.filter((t) => t.status === "missed").length,
    totalTickets: s.tickets.length,
    avgServeMin: avg(serves),
  };
}

export function estimateFor(s: DayState, ticket: Ticket) {
  const waiting = s.tickets.filter(
    (t) => t.pro === ticket.pro && t.status === "waiting" && t.n < ticket.n
  ).length;
  const busy = s.tickets.some((t) => t.pro === ticket.pro && t.status === "serving");
  const ahead = waiting + (busy ? 1 : 0);
  const done = s.tickets.filter(
    (t) => t.pro === ticket.pro && t.status === "done" && t.called && t.finished
  );
  const avgMin = done.length
    ? done.reduce((a, t) => a + (t.finished! - t.called!) / 60000, 0) / done.length
    : 8;
  return { ahead, minutes: Math.max(Math.round(ahead * avgMin), ahead > 0 ? 3 : 0) };
}

/* ================= helpers de tiempo ================= */

export const fmtClock = (ts: number) =>
  new Date(ts).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });

export function relTime(ts: number, now: number) {
  const min = Math.max(0, Math.round((now - ts) / 60000));
  if (min < 1) return "recién";
  if (min === 1) return "hace 1 min";
  return `hace ${min} min`;
}

export function fmtDuration(from: number, to: number) {
  const min = Math.max(0, Math.round((to - from) / 60000));
  if (min < 1) return "menos de 1 min";
  return `${min} min`;
}

export const fullName = (t: Ticket) => `${t.name} ${t.last}`;
export const roleOf = (pros: Professional[], t: Ticket) => proFrom(pros, t.pro).rol;
