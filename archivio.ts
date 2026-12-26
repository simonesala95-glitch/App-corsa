// Tutti i dati dell'app, salvati solo sul telefono.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { nuovoId } from './allenamenti';
import type { Allenamento, Dati, Impostazioni, Svolto } from './tipi';

const CHIAVE = 'corsa.dati';
export const CARTELLA_PREDEFINITA = 'I miei allenamenti';

const VUOTI: Dati = {
  versione: 1,
  allenamenti: [],
  cartelle: [CARTELLA_PREDEFINITA],
  svolti: [],
  impostazioni: { riscaldamento: 300, defaticamento: 300, suono: true, vibrazione: true, voce: true },
};

let dati: Dati = VUOTI;
let coda: Promise<unknown> = Promise.resolve();
let suErrore: (messaggio: string) => void = () => {};
const ascoltatori = new Set<() => void>();

export const leggiDati = () => dati;
export const alErrore = (f: (messaggio: string) => void) => { suErrore = f; };

/** Da usare nelle schermate: si aggiornano da sole quando i dati cambiano. */
export function useDati(): Dati {
  return useSyncExternalStore((f) => { ascoltatori.add(f); return () => { ascoltatori.delete(f); }; }, leggiDati, leggiDati);
}

export async function caricaDati(): Promise<void> {
  const testo = await AsyncStorage.getItem(CHIAVE);
  if (!testo) return;
  try {
    const letti = JSON.parse(testo) as Partial<Dati>;
    // I valori mancanti (aggiunti in versioni future) prendono quelli predefiniti.
    dati = { ...VUOTI, ...letti, impostazioni: { ...VUOTI.impostazioni, ...letti.impostazioni } };
  } catch {
    // Dati illeggibili: ne conservo una copia invece di sovrascriverli.
    await AsyncStorage.setItem(`${CHIAVE}.danneggiati`, testo);
  }
}

function cambia(nuovi: Partial<Dati>) {
  dati = { ...dati, ...nuovi };
  ascoltatori.forEach((f) => f());
  const testo = JSON.stringify(dati);
  coda = coda
    .then(() => AsyncStorage.setItem(CHIAVE, testo))
    .catch(() => suErrore('Non riesco a salvare i dati. Controlla lo spazio libero sul telefono.'));
}

export const cambiaImpostazioni = (i: Partial<Impostazioni>) =>
  cambia({ impostazioni: { ...dati.impostazioni, ...i } });

export const trovaAllenamento = (id?: string) => dati.allenamenti.find((a) => a.id === id);

export function salvaAllenamento(a: Allenamento) {
  const esiste = dati.allenamenti.some((x) => x.id === a.id);
  cambia({
    allenamenti: esiste ? dati.allenamenti.map((x) => (x.id === a.id ? a : x)) : [...dati.allenamenti, a],
    cartelle: dati.cartelle.includes(a.cartella) ? dati.cartelle : [...dati.cartelle, a.cartella],
  });
}

export const eliminaAllenamento = (id: string) =>
  cambia({ allenamenti: dati.allenamenti.filter((a) => a.id !== id) });

export function duplicaAllenamento(a: Allenamento) {
  const nomi = new Set(dati.allenamenti.map((x) => x.nome));
  let nome = `${a.nome} (copia)`;
  for (let n = 2; nomi.has(nome); n++) nome = `${a.nome} (copia ${n})`;
  salvaAllenamento({ ...a, id: nuovoId(), nome, creato: new Date().toISOString(), ultimoUso: undefined });
}

/** Aggiunge una cartella e restituisce il nome da usare (quello già esistente, se c'è). */
export function creaCartella(nome: string): string {
  const pulito = nome.trim();
  const esistente = dati.cartelle.find((c) => c.toLowerCase() === pulito.toLowerCase());
  if (esistente) return esistente;
  cambia({ cartelle: [...dati.cartelle, pulito] });
  return pulito;
}

export const segnaUso = (id: string) =>
  cambia({ allenamenti: dati.allenamenti.map((a) => (a.id === id ? { ...a, ultimoUso: new Date().toISOString() } : a)) });

export const ultimoUsato = (d: Dati): Allenamento | undefined =>
  d.allenamenti.filter((a) => a.ultimoUso).sort((a, b) => b.ultimoUso!.localeCompare(a.ultimoUso!))[0];

/** Elenco degli svolti dal più recente. */
export const svoltiRecenti = (d: Dati) => [...d.svolti].sort((a, b) => b.data.localeCompare(a.data));

export function salvaSvolto(s: Svolto) {
  const esiste = dati.svolti.some((x) => x.id === s.id);
  cambia({ svolti: esiste ? dati.svolti.map((x) => (x.id === s.id ? s : x)) : [...dati.svolti, s] });
}

export const eliminaSvolto = (id: string) => cambia({ svolti: dati.svolti.filter((s) => s.id !== id) });
