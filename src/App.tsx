import { useState } from "react";
import Home, { type View } from "./views/Home";
import Kiosk from "./views/Kiosk";
import Panel from "./views/Panel";
import Board from "./views/Board";

export default function App() {
  const [view, setView] = useState<View>("home");

  return (
    <div key={view} className="anim-fade min-h-screen">
      {view === "home" && <Home go={setView} />}
      {view === "kiosk" && <Kiosk back={() => setView("home")} />}
      {view === "panel" && <Panel back={() => setView("home")} />}
      {view === "board" && <Board back={() => setView("home")} />}
    </div>
  );
}
