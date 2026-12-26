const GIORNI = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const MESI = [
  'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre',
];

/** 560 → "9:20"; oltre l'ora "1:05:00". */
export function mmss(secondi: number): string {
  const s = Math.max(0, Math.round(secondi));
  const due = (n: number) => String(n).padStart(2, '0');
  const ore = Math.floor(s / 3600);
  const min = Math.floor((s % 3600) / 60);
  return ore > 0 ? `${ore}:${due(min)}:${due(s % 60)}` : `${min}:${due(s % 60)}`;
}

/** 30 → "30″", 120 → "2′", 90 → "1′30″". */
export function breve(s: number): string {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m === 0 ? `${r}″` : r === 0 ? `${m}′` : `${m}′${r}″`;
}

/** Durata come va letta a voce: "1 minuto e 30 secondi". */
export function parlata(s: number): string {
  const m = Math.floor(s / 60);
  const r = s % 60;
  const min = plurale(m, 'minuto', 'minuti');
  const sec = plurale(r, 'secondo', 'secondi');
  return m === 0 ? sec : r === 0 ? min : `${min} e ${sec}`;
}

export function dataCompleta(iso: string): string {
  const d = new Date(iso);
  return `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
}
export function dataCorta(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MESI[d.getMonth()].slice(0, 3)}`;
}
export function dataRiquadro(iso: string) {
  const d = new Date(iso);
  return {
    giorno: GIORNI[d.getDay()].slice(0, 3).toUpperCase(),
    numero: String(d.getDate()),
    mese: MESI[d.getMonth()].slice(0, 3).toUpperCase(),
  };
}

export function plurale(n: number, uno: string, tanti: string) {
  return `${n} ${n === 1 ? uno : tanti}`;
}
