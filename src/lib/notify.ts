/* Notificaciones del navegador para el panel del profesional */
import { pad3 } from "./data";
import { logoAbsoluteUrl } from "../components/ui";

export type NotifySupport = "granted" | "denied" | "default" | "unsupported";

export const canNotify = () =>
  typeof window !== "undefined" && "Notification" in window;

export function notifyStatus(): NotifySupport {
  if (!canNotify()) return "unsupported";
  return Notification.permission as NotifySupport;
}

export async function requestNotifyPermission(): Promise<NotifySupport> {
  if (!canNotify()) return "unsupported";
  if (Notification.permission === "default") {
    try {
      await Notification.requestPermission();
    } catch {
      /* algunos navegadores exigen gesto directo */
    }
  }
  return Notification.permission as NotifySupport;
}

/** Pop-up del navegador: nueva persona en la fila */
export function notifyNewArrival(n: number, name: string, rol: string): boolean {
  if (!canNotify() || Notification.permission !== "granted") return false;
  try {
    const nf = new Notification("Nueva persona en su fila", {
      body: `N° ${pad3(n)} · ${name} acaba de tomar número para ${rol}.`,
      icon: logoAbsoluteUrl(),
      badge: logoAbsoluteUrl(),
      tag: `canela-llegada-${n}`,
      requireInteraction: false,
    });
    nf.onclick = () => {
      window.focus();
      nf.close();
    };
    setTimeout(() => nf.close(), 8000);
    return true;
  } catch {
    return false;
  }
}

/** Aviso de prueba para confirmar que los pop-ups funcionan */
export function notifyTest(): boolean {
  if (!canNotify() || Notification.permission !== "granted") return false;
  try {
    const nf = new Notification("Avisos activados", {
      body: "Recibirá un aviso como este cada vez que una persona tome número en su fila.",
      icon: logoAbsoluteUrl(),
      tag: "canela-test",
    });
    setTimeout(() => nf.close(), 6000);
    return true;
  } catch {
    return false;
  }
}
