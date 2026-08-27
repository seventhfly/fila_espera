import { useSyncExternalStore } from "react";
import { PROFESSIONALS, proById } from "./data";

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

/* ================= persistencia + sync ================= */

const KEY = "muni-canela-queue-v1";

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const fresh = (): DayState => ({ day: todayStr(), next: 1, tickets: [] });

function load(): DayState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as DayState;
      if (s && s.day === todayStr() && Array.isArray(s.tickets)) return s;
    }
  } catch {
    /* estado corrupto: empezar de cero */
  }
  return fresh();
}

let state: DayState = load();
const listeners = new Set<() => void>();

let bc: BroadcastChannel | null = null;
try {
  bc = new BroadcastChannel("muni-canela-queue");
  bc.onmessage = (e: MessageEvent<DayState>) => {
    if (e.data && e.data.day === todayStr()) {
      state = e.data;
      emit();
    }
  };
} catch {
  bc = null;
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY && e.newValue) {
      try {
        const s = JSON.parse(e.newValue) as DayState;
        if (s.day === todayStr()) {
          state = s;
          emit();
        }
      } catch {
        /* ignorar */
      }
    }
  });
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* sin espacio */
  }
}
function emit() {
  listeners.forEach((l) => l());
}
function commit(next: DayState) {
  state = next;
  persist();
  emit();
  try {
    bc?.postMessage(next);
  } catch {
    /* canal cerrado */
  }
}

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/* ================= acciones ================= */

export function takeTicket(pro: string, name: string, last: string): Ticket {
  const t: Ticket = {
    id: uid(),
    n: state.next,
    name: name.trim(),
    last: last.trim(),
    pro,
    status: "waiting",
    created: Date.now(),
  };
  commit({ ...state, next: state.next + 1, tickets: [...state.tickets, t] });
  return t;
}

export function callNext(pro: string): Ticket | null {
  const already = state.tickets.find((t) => t.pro === pro && t.status === "serving");
  if (already) return already;
  const next = state.tickets
    .filter((t) => t.pro === pro && t.status === "waiting")
    .sort((a, b) => a.n - b.n)[0];
  if (!next) return null;
  commit({
    ...state,
    tickets: state.tickets.map((t) =>
      t.id === next.id ? { ...t, status: "serving" as const, called: Date.now() } : t
    ),
  });
  return { ...next, status: "serving", called: Date.now() };
}

export function recall(id: string) {
  commit({
    ...state,
    tickets: state.tickets.map((t) => (t.id === id ? { ...t, flash: Date.now() } : t)),
  });
}

export function finishTicket(id: string) {
  commit({
    ...state,
    tickets: state.tickets.map((t) =>
      t.id === id ? { ...t, status: "done" as const, finished: Date.now() } : t
    ),
  });
}

export function missTicket(id: string) {
  commit({
    ...state,
    tickets: state.tickets.map((t) =>
      t.id === id ? { ...t, status: "missed" as const, finished: Date.now() } : t
    ),
  });
}

export function resetDay() {
  commit(fresh());
}

export function useQueue(): DayState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state
  );
}

/* ================= selectores ================= */

export const waitingOf = (s: DayState, pro: string) =>
  s.tickets.filter((t) => t.pro === pro && t.status === "waiting").sort((a, b) => a.n - b.n);

export const servingOf = (s: DayState, pro: string) =>
  s.tickets.find((t) => t.pro === pro && t.status === "serving") ?? null;

export const lastDoneOf = (s: DayState, pro: string) => {
  const done = s.tickets.filter((t) => t.pro === pro && t.status === "done");
  return done.length ? done[done.length - 1] : null;
};

export interface ProStats {
  pro: string;
  waiting: number;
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
  avgServeMin: number | null;
}

export function computeStats(s: DayState): GlobalStats {
  const perPro: ProStats[] = PROFESSIONALS.map((p) => {
    const mine = s.tickets.filter((t) => t.pro === p.id);
    const waiting = mine.filter((t) => t.status === "waiting");
    const done = mine.filter((t) => t.status === "done");
    const missed = mine.filter((t) => t.status === "missed");
    const waits = done.filter((t) => t.called).map((t) => (t.called! - t.created) / 60000);
    const serves = done
      .filter((t) => t.called && t.finished)
      .map((t) => (t.finished! - t.called!) / 60000);
    const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const last = done.length ? done[done.length - 1].n : missed.length ? missed[missed.length - 1].n : null;
    return {
      pro: p.id,
      waiting: waiting.length,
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
  const avgServeMin = serves.length
    ? serves.reduce((a, b) => a + b, 0) / serves.length
    : null;

  return {
    perPro,
    totalWaiting: s.tickets.filter((t) => t.status === "waiting").length,
    totalServing: s.tickets.filter((t) => t.status === "serving").length,
    totalServed: allDone.length,
    totalMissed: s.tickets.filter((t) => t.status === "missed").length,
    avgServeMin,
  };
}

/** posición y espera estimada para un ticket recién tomado */
export function estimateFor(s: DayState, ticket: Ticket) {
  const waiting = s.tickets.filter(
    (t) => t.pro === ticket.pro && t.status === "waiting" && t.n < ticket.n
  ).length;
  const busy = s.tickets.some((t) => t.pro === ticket.pro && t.status === "serving");
  const ahead = waiting + (busy ? 1 : 0);
  const done = s.tickets.filter((t) => t.pro === ticket.pro && t.status === "done" && t.called && t.finished);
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
export const roleOf = (t: Ticket) => proById(t.pro).rol;
