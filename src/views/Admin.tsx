import { useEffect, useMemo, useState } from "react";
import type { Route } from "../App";
import { ICON_CHOICES, type Professional } from "../lib/data";
import {
  addPro,
  computeStats,
  deletePro,
  nextOffice,
  updatePro,
  updateSettings,
  usePros,
  useQueue,
  useSettings,
} from "../lib/store";
import { describeVoice, speak, ttsSupported } from "../lib/voice";
import {
  ArrowLeft,
  CheckIcon,
  GearIcon,
  LockIcon,
  MicIcon,
  PencilIcon,
  PlusIcon,
  RoleIcon,
  ShieldIcon,
  TrashIcon,
  XIcon,
} from "../components/icons";
import { Dots, LiveClock, MuniWordmark, SettingRow } from "../components/ui";

interface FormState {
  nombre: string;
  rol: string;
  short: string;
  funcion: string;
  office: string;
  icon: string;
}

const emptyForm = (): FormState => ({
  nombre: "",
  rol: "",
  short: "",
  funcion: "",
  office: nextOffice(),
  icon: "hands",
});

export default function Admin({ go }: { go: (r: Route) => void }) {
  const pros = usePros();
  const queue = useQueue();
  const settings = useSettings();
  const stats = computeStats(queue, pros);

  const [editing, setEditing] = useState<Professional | null>(null);
  const [creating, setCreating] = useState(false);
  const [armedDelete, setArmedDelete] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<{ id: string; msg: string } | null>(null);

  useEffect(() => {
    if (!armedDelete) return;
    const id = setTimeout(() => setArmedDelete(null), 4000);
    return () => clearTimeout(id);
  }, [armedDelete]);

  function handleDelete(p: Professional) {
    if (armedDelete !== p.id) {
      setArmedDelete(p.id);
      setDeleteError(null);
      return;
    }
    const res = deletePro(p.id);
    if (!res.ok) {
      setDeleteError({ id: p.id, msg: res.error ?? "No se pudo eliminar." });
      setArmedDelete(null);
    } else {
      setArmedDelete(null);
      setDeleteError(null);
    }
  }

  return (
    <div className="min-h-screen bg-paper flex flex-col relative">
      <Dots className="absolute right-0 top-16 h-64 w-80 text-cielo-200/50 pointer-events-none" />

      <header className="relative z-10 bg-cielo-900 text-paper">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-4 flex items-center gap-4">
          <MuniWordmark light />
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-naranja-500 text-cacao-950 px-3 py-1 text-xs font-bold uppercase tracking-wider">
            <ShieldIcon className="w-4 h-4" /> Administración
          </span>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden md:block">
              <LiveClock light />
            </div>
            <button
              onClick={() => go("setup")}
              className="inline-flex items-center gap-2 rounded-lg border border-cielo-600 text-cielo-200 hover:bg-cielo-800 hover:text-paper px-3.5 py-2 text-sm font-semibold transition-all active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" /> Cambiar pantalla
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-5 lg:px-8 py-6 grid lg:grid-cols-[360px_1fr] gap-6 items-start">
        {/* ===== columna ajustes ===== */}
        <aside className="space-y-5">
          <section className="anim-rise rounded-xl border border-cacao-100 bg-white p-5">
            <h2 className="flex items-center gap-2 font-display font-extrabold text-xl text-cacao-800">
              <GearIcon className="w-6 h-6 text-cielo-600" /> Configuración general
            </h2>

            <div className="mt-4 space-y-3">
              <SettingRow
                icon={<LockIcon className="w-6 h-6" />}
                title="Bloquear tótem ciudadano"
                desc="Impide que el público salte desde la tablet a los demás paneles. Sin bloqueo, el tótem muestra el botón «volver»."
                checked={settings.lockKiosk}
                onChange={(v) => updateSettings({ lockKiosk: v })}
              />
              <SettingRow
                icon={<MicIcon className="w-6 h-6" />}
                title="Voz femenina en llamados"
                desc="La pantalla de la sala anuncia en voz alta el número y el nombre de cada persona."
                checked={settings.voiceEnabled}
                onChange={(v) => updateSettings({ voiceEnabled: v })}
              />
            </div>

            <div className="mt-4 rounded-lg bg-cielo-50 border border-cielo-200 p-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-cielo-700">Voz seleccionada</p>
              <p className="text-sm text-cacao-700 mt-0.5 font-medium">{ttsSupported() ? describeVoice() : "No disponible en este navegador"}</p>
              <button
                onClick={() =>
                  speak("Hola, bienvenido a la Municipalidad de Canela. Número uno, María Cortés, por favor acérquese a la oficina de vivienda.")
                }
                disabled={!ttsSupported()}
                className="mt-2.5 inline-flex items-center gap-2 rounded-lg bg-cielo-700 hover:bg-cielo-600 disabled:bg-cacao-200 disabled:cursor-not-allowed text-paper text-sm font-bold px-4 py-2.5 transition-all active:scale-95"
              >
                <MicIcon className="w-4 h-4" /> Probar voz
              </button>
            </div>
          </section>

          <section className="anim-rise rounded-xl border border-cacao-100 bg-white p-5" style={{ animationDelay: "0.08s" }}>
            <h2 className="font-display font-extrabold text-xl text-cacao-800">El día en cifras</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { label: "Números emitidos", value: stats.totalTickets, cls: "text-cielo-700" },
                { label: "Atendidos", value: stats.totalServed, cls: "text-exito-600" },
                { label: "En espera", value: stats.totalWaiting, cls: "text-naranja-600" },
                { label: "Ausentes", value: stats.totalMissed, cls: "text-peligro-600" },
              ].map((k) => (
                <div key={k.label} className="rounded-lg bg-cacao-50/70 border border-cacao-100 p-3">
                  <p className={`tnum font-display font-extrabold text-3xl ${k.cls}`}>{k.value}</p>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cacao-400 mt-0.5">{k.label}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>

        {/* ===== columna profesionales ===== */}
        <section className="anim-rise rounded-xl border border-cacao-100 bg-white overflow-hidden" style={{ animationDelay: "0.12s" }}>
          <div className="flex items-center gap-3 px-5 py-4 border-b border-cacao-100 bg-cacao-50/50">
            <h2 className="font-display font-extrabold text-xl text-cacao-800">
              Profesionales y cargos
              <span className="tnum ml-2 text-sm font-bold text-cielo-600 bg-cielo-100 rounded-full px-2.5 py-0.5 align-middle">
                {pros.length}
              </span>
            </h2>
            <button
              onClick={() => setCreating(true)}
              className="ml-auto inline-flex items-center gap-2 rounded-lg bg-naranja-500 hover:bg-naranja-400 text-cacao-950 font-display font-bold px-4 py-2.5 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
            >
              <PlusIcon className="w-5 h-5" /> Agregar profesional
            </button>
          </div>

          <ul className="divide-y divide-cacao-50">
            {pros.length === 0 && (
              <li className="px-5 py-10 text-center text-cacao-400">
                No hay profesionales registrados. Agregue al equipo con el botón naranja.
              </li>
            )}
            {pros.map((p) => {
              const st = stats.perPro.find((s) => s.pro === p.id);
              const armed = armedDelete === p.id;
              const err = deleteError?.id === p.id ? deleteError.msg : null;
              return (
                <li key={p.id} className="px-5 py-4 hover:bg-cielo-50/40 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="w-12 h-12 rounded-lg bg-cielo-800 text-durazno-200 grid place-items-center shrink-0">
                      <RoleIcon icon={p.icon} className="w-7 h-7" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-bold text-lg text-cacao-800 leading-tight truncate">
                        {p.rol}
                        <span className="ml-2 text-xs font-bold text-cacao-400 bg-cacao-50 border border-cacao-100 rounded-full px-2 py-0.5 align-middle">
                          {p.office}
                        </span>
                      </p>
                      <p className="text-sm text-cacao-500 truncate">{p.nombre} · «{p.short}»</p>
                      <p className="text-xs text-cacao-400 truncate mt-0.5">{p.funcion}</p>
                    </div>
                    <div className="hidden md:flex items-center gap-2 shrink-0 text-xs font-bold">
                      <span className={`tnum rounded-full px-2.5 py-1 border ${(st?.waiting ?? 0) > 0 ? "bg-naranja-100 text-naranja-700 border-naranja-300" : "bg-cacao-50 text-cacao-400 border-cacao-100"}`}>
                        {(st?.waiting ?? 0)} en espera
                      </span>
                      <span className="tnum rounded-full px-2.5 py-1 bg-exito-100 text-exito-600 border border-exito-500/30">
                        {st?.served ?? 0} atendidos
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setEditing(p)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-cielo-300 text-cielo-700 hover:bg-cielo-700 hover:text-paper px-3 py-2 text-sm font-bold transition-all active:scale-95"
                      >
                        <PencilIcon className="w-4 h-4" /> <span className="hidden sm:inline">Editar</span>
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-bold transition-all active:scale-95 ${
                          armed
                            ? "bg-peligro-500 border-peligro-500 text-white anim-blink"
                            : "border-peligro-500/40 text-peligro-600 hover:bg-peligro-500 hover:text-white"
                        }`}
                      >
                        {armed ? <CheckIcon className="w-4 h-4" /> : <TrashIcon className="w-4 h-4" />}
                        <span className="hidden sm:inline">{armed ? "¿Confirmar?" : "Eliminar"}</span>
                      </button>
                    </div>
                  </div>
                  {err && (
                    <p className="anim-rise mt-2.5 text-sm font-semibold text-peligro-600 bg-peligro-100 border border-peligro-500/30 rounded-lg px-3 py-2">
                      {err}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      {(creating || editing) && (
        <ProFormModal
          key={editing?.id ?? "new"}
          initial={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

/* ================= modal crear / editar ================= */

function ProFormModal({ initial, onClose }: { initial: Professional | null; onClose: () => void }) {
  const [form, setForm] = useState<FormState>(() =>
    initial
      ? {
          nombre: initial.nombre,
          rol: initial.rol,
          short: initial.short,
          funcion: initial.funcion,
          office: initial.office,
          icon: initial.icon,
        }
      : emptyForm()
  );
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [shake, setShake] = useState(0);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const valid = useMemo(() => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (form.nombre.trim().length < 3) e.nombre = "Escriba el nombre completo.";
    if (form.rol.trim().length < 3) e.rol = "Indique el cargo o puesto.";
    if (form.short.trim().length < 2) e.short = "Nombre corto para la pantalla (mín. 2).";
    if (form.funcion.trim().length < 5) e.funcion = "Describa brevemente la función.";
    if (form.office.trim().length < 2) e.office = "Indique la oficina o box.";
    return e;
  }, [form]);

  function submit() {
    if (Object.keys(valid).length) {
      setErrors(valid);
      setShake((s) => s + 1);
      return;
    }
    const data = {
      nombre: form.nombre.trim(),
      rol: form.rol.trim(),
      short: form.short.trim(),
      funcion: form.funcion.trim(),
      office: form.office.trim(),
      icon: form.icon,
    };
    if (initial) updatePro(initial.id, data);
    else addPro(data);
    onClose();
  }

  const field = (label: string, k: keyof FormState, placeholder: string, span2 = false) => (
    <label className={`block ${span2 ? "sm:col-span-2" : ""}`}>
      <span className="text-sm font-bold text-cacao-700">{label}</span>
      <input
        value={form[k]}
        onChange={set(k)}
        placeholder={placeholder}
        className={`mt-1 w-full rounded-lg border-2 bg-white px-3.5 py-2.5 font-medium text-ink placeholder:text-cacao-200 focus:outline-none transition-colors ${
          errors[k] ? "border-peligro-500" : "border-cacao-200 focus:border-naranja-500"
        }`}
      />
      {errors[k] && <span className="block mt-1 text-xs font-semibold text-peligro-600">{errors[k]}</span>}
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center bg-cacao-950/50 backdrop-blur-[2px] anim-fade p-0 sm:p-6" onClick={onClose}>
      <div
        className="anim-sheet sm-anim-pop bg-paper sm:rounded-xl rounded-t-2xl max-w-2xl w-full mx-auto p-6 lg:p-8 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-naranja-600">
              {initial ? "Editar puesto" : "Nuevo puesto"}
            </p>
            <h3 className="font-display font-extrabold text-2xl text-cacao-800 mt-0.5">
              {initial ? initial.rol : "Agregar profesional"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="grid place-items-center w-10 h-10 rounded-lg border border-cacao-200 bg-white text-cacao-500 hover:bg-cielo-50 active:scale-95 transition-all shrink-0"
            aria-label="Cerrar"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div key={shake} className={`mt-5 grid sm:grid-cols-2 gap-4 ${shake ? "anim-shake" : ""}`}>
          {field("Cargo o puesto", "rol", "Ej.: Encargado de Deportes")}
          {field("Nombre corto (pantalla)", "short", "Ej.: Deportes")}
          {field("Nombre del profesional", "nombre", "Ej.: Ana Peralta Soto", true)}
          {field("Función que cumple", "funcion", "Ej.: Talleres deportivos, escuela de fútbol y vida sana", true)}
          {field("Oficina / box", "office", "Ej.: Oficina 11")}

          <div className="sm:col-span-2">
            <span className="text-sm font-bold text-cacao-700">Ícono del puesto</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {ICON_CHOICES.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, icon: ic }))}
                  className={`grid place-items-center w-12 h-12 rounded-lg border-2 transition-all active:scale-90 ${
                    form.icon === ic
                      ? "bg-cielo-700 border-cielo-700 text-durazno-200 scale-105 shadow"
                      : "bg-white border-cacao-200 text-cacao-500 hover:border-cielo-400 hover:text-cielo-600"
                  }`}
                >
                  <RoleIcon icon={ic} className="w-6 h-6" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onClose}
            className="sm:w-40 rounded-xl border-2 border-cacao-200 bg-white px-5 py-3.5 font-display font-bold text-cacao-700 hover:bg-cacao-50 active:scale-95 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={submit}
            className="flex-1 inline-flex items-center justify-center gap-2.5 rounded-xl bg-cielo-700 hover:bg-cielo-600 text-paper font-display font-bold text-lg px-5 py-3.5 transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
          >
            <CheckIcon className="w-5 h-5 text-durazno-200" />
            {initial ? "Guardar cambios" : "Crear puesto"}
          </button>
        </div>

        <p className="mt-4 text-xs text-cacao-400">
          Los cambios se reflejan de inmediato en el tótem, los paneles y la pantalla de llamados de todos los
          dispositivos conectados.
        </p>
      </div>
    </div>
  );
}
