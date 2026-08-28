import { useEffect, useState } from "react";
import Setup from "./views/Setup";
import Kiosk from "./views/Kiosk";
import Panel from "./views/Panel";
import Board from "./views/Board";
import Admin from "./views/Admin";

export type Route = "setup" | "totem" | "panel" | "board" | "admin";

const ROUTES: Route[] = ["setup", "totem", "panel", "board", "admin"];
const DEVICE_KEY = "muni-canela-device-v1";

function fromHash(): Route | null {
  const h = window.location.hash.replace(/^#\/?/, "") as Route;
  return ROUTES.includes(h) && h !== "setup" ? h : null;
}

function fromDevice(): Route | null {
  try {
    const d = localStorage.getItem(DEVICE_KEY) as Route | null;
    return d && ROUTES.includes(d) && d !== "setup" ? d : null;
  } catch {
    return null;
  }
}

/** Navega y recuerda qué pantalla es este dispositivo */
export function navigate(r: Route) {
  try {
    if (r === "setup") localStorage.removeItem(DEVICE_KEY);
    else localStorage.setItem(DEVICE_KEY, r);
  } catch {
    /* sin storage */
  }
  window.location.hash = r === "setup" ? "" : `#/${r}`;
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => {
    const h = fromHash();
    if (h) return h;
    const d = fromDevice();
    if (d) {
      window.location.hash = `#/${d}`;
      return d;
    }
    return "setup";
  });

  useEffect(() => {
    const onHash = () => setRoute(fromHash() ?? "setup");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <div key={route} className="anim-fade min-h-screen">
      {route === "setup" && <Setup go={navigate} />}
      {route === "totem" && <Kiosk go={navigate} />}
      {route === "panel" && <Panel go={navigate} />}
      {route === "board" && <Board go={navigate} />}
      {route === "admin" && <Admin go={navigate} />}
    </div>
  );
}
