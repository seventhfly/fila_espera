/* Voz femenina en español vía Web Speech API */

export const ttsSupported = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

let cached: SpeechSynthesisVoice[] = [];

function refresh() {
  if (ttsSupported()) cached = window.speechSynthesis.getVoices();
}

if (ttsSupported()) {
  refresh();
  try {
    window.speechSynthesis.addEventListener("voiceschanged", refresh);
  } catch {
    /* navegadores antiguos */
  }
}

const FEMALE_HINT =
  /(m[oó]nica|paulina|francisca|paula|luciana|sabina|helena|laura|marisol|isabel|camila|catalina|elena|alejandra|dalia|soledad|ver[oó]nica|gabriela|fernanda|female|mujer|woman)/i;

/* Español neutro: primero latinoamericano neutro (es-US / es-419 / es-MX),
   luego cualquier voz femenina en español; se evita el castellano peninsular. */
const localeRank = ["es-us", "es-419", "es-mx", "es-la", "es-cl", "es-co", "es-ar", "es-pe"];

const norm = (v: SpeechSynthesisVoice) => v.lang?.toLowerCase().replace("_", "-") ?? "";

export function pickFemaleSpanish(): SpeechSynthesisVoice | null {
  if (!cached.length) refresh();
  const es = cached.filter((v) => norm(v).startsWith("es"));
  if (!es.length) return null;
  const fem = es.filter((v) => FEMALE_HINT.test(v.name));
  for (const loc of localeRank) {
    const hit = fem.find((v) => norm(v).startsWith(loc));
    if (hit) return hit;
  }
  if (fem.length) return fem[0];
  for (const loc of localeRank) {
    const hit = es.find((v) => norm(v).startsWith(loc) && /google/i.test(v.name));
    if (hit) return hit;
  }
  const google = es.find((v) => /google/i.test(v.name));
  return google ?? es[0];
}

export function describeVoice(): string {
  const v = pickFemaleSpanish();
  if (!v) return "Voz del sistema (español)";
  return `${v.name} · ${v.lang}`;
}

export interface SpeakOpts {
  rate?: number;
  pitch?: number;
}

export function speak(text: string, opts: SpeakOpts = {}) {
  if (!ttsSupported()) return;
  const u = new SpeechSynthesisUtterance(text);
  const v = pickFemaleSpanish();
  if (v) {
    u.voice = v;
    u.lang = v.lang;
  } else {
    u.lang = "es-419";
  }
  u.rate = opts.rate ?? 0.95;
  u.pitch = opts.pitch ?? 1.08;
  u.volume = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

/** Anuncio de llamado en español neutro: número + nombre + destino */
export function speakCall(n: number, name: string, rol: string, office: string) {
  speak(
    `Atención. Número ${n}. ${name}. Por favor, diríjase a ${rol}, ${office}. Repito: ${name}, número ${n}. Gracias.`
  );
}

/** Chime de campana (WebAudio) que acompaña la voz */
export function chime() {
  try {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const t = ctx.currentTime;
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 0.9);
      o.connect(g).connect(ctx.destination);
      o.start(t + i * 0.18);
      o.stop(t + i * 0.18 + 1);
    });
    setTimeout(() => ctx.close(), 1600);
  } catch {
    /* sin audio */
  }
}
