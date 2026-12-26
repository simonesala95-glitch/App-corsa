// L'allenamento in corso. Vive fuori dalle schermate: nella fase "schermo spento"
// basterà farlo girare dentro il servizio in background.
import { useSyncExternalStore } from 'react';
import { nuovoId } from './allenamenti';
import { segnaUso } from './archivio';
import { avvisaCambio, preparaAvvisi, zittisci } from './avvisi';
import { aggiorna, avvia as avviaMotore, type Motore, pausa as pausaMotore, preparaMotore, riepiloga, salta as saltaMotore } from './motore';
import type { Allenamento, Svolto } from './tipi';

export interface Corsa { allenamento: Allenamento; motore: Motore; ora: number; inizio: number }

let corsa: Corsa | null = null;
/** Riepilogo dell'ultima corsa, in attesa di essere salvato o scartato. */
let daSalvare: Svolto | null = null;
let battito: ReturnType<typeof setInterval> | undefined;
const ascoltatori = new Set<() => void>();

const leggi = () => corsa;
export const useCorsa = () =>
  useSyncExternalStore((f) => { ascoltatori.add(f); return () => { ascoltatori.delete(f); }; }, leggi, leggi);
export const leggiDaSalvare = () => daSalvare;
export const dimenticaDaSalvare = () => { daSalvare = null; };

function metti(motore: Motore, ora: number) {
  if (!corsa) return;
  const prima = corsa.motore;
  corsa = { ...corsa, motore, ora };
  if (motore.stato === 'finito') {
    if (prima.stato !== 'finito') {
      chiudi(ora);
      avvisaCambio('Allenamento completato');
    }
  } else if (motore.indice !== prima.indice || prima.stato === 'pronto') {
    avvisaCambio(motore.passi[motore.indice].messaggio);
  }
  ascoltatori.forEach((f) => f());
}

function chiudi(ora: number) {
  clearInterval(battito);
  if (corsa) daSalvare = riepiloga(corsa.allenamento, corsa.motore, ora, corsa.inizio, nuovoId());
}

export function prepara(allenamento: Allenamento) {
  annulla();
  preparaAvvisi();
  corsa = { allenamento, motore: preparaMotore(allenamento), ora: Date.now(), inizio: 0 };
  ascoltatori.forEach((f) => f());
}

export function avvia() {
  if (!corsa) return;
  const ora = Date.now();
  if (corsa.motore.stato === 'pronto') {
    corsa = { ...corsa, inizio: ora };
    const motore = avviaMotore(corsa.motore, ora);
    segnaUso(corsa.allenamento.id);
    metti(motore, ora);
  } else {
    metti(avviaMotore(corsa.motore, ora), ora);
  }
  clearInterval(battito);
  battito = setInterval(() => {
    const adesso = Date.now();
    if (corsa) metti(aggiorna(corsa.motore, adesso), adesso);
  }, 200);
}

export function pausa() {
  const ora = Date.now();
  clearInterval(battito);
  if (corsa) metti(pausaMotore(corsa.motore, ora), ora);
}

export function salta() {
  const ora = Date.now();
  if (corsa) metti(saltaMotore(corsa.motore, ora), ora);
}

/** Stop premuto due volte: prepara il riepilogo come "Interrotto". */
export function interrompi() {
  if (!corsa) return;
  const ora = Date.now();
  metti(aggiorna(corsa.motore, ora), ora);
  if (corsa.motore.stato === 'finito') return;
  chiudi(ora);
  zittisci();
}

/** Esce senza riepilogo. */
export function annulla() {
  clearInterval(battito);
  if (corsa && corsa.motore.stato !== 'finito') zittisci();
  corsa = null;
}
