// Il cuore del timer. Funzioni pure: ricevono l'ora attuale e non contano mai i "tick",
// quindi il tempo resta esatto anche se il telefono rallenta l'app.
import { espandi } from './allenamenti';
import type { Allenamento, Passo, Svolto } from './tipi';

export interface Motore {
  passi: Passo[];
  indice: number;
  stato: 'pronto' | 'corsa' | 'pausa' | 'finito';
  /** Millisecondi del tratto corrente accumulati prima dell'ultimo avvio. */
  base: number;
  /** Ora dell'ultimo avvio, null se fermo. */
  da: number | null;
  /** Millisecondi davvero svolti per ogni tratto già chiuso. */
  svolti: number[];
}

export const preparaMotore = (a: Allenamento): Motore =>
  ({ passi: espandi(a.attivita), indice: 0, stato: 'pronto', base: 0, da: null, svolti: [] });

const nelPasso = (m: Motore, ora: number) => m.base + (m.da === null ? 0 : Math.max(0, ora - m.da));

/** Chiude i tratti scaduti; l'eventuale ritardo viene scalato dal tratto successivo. */
export function aggiorna(m: Motore, ora: number): Motore {
  if (m.stato !== 'corsa') return m;
  let { indice } = m;
  let resto = nelPasso(m, ora);
  const svolti = [...m.svolti];
  while (indice < m.passi.length && resto >= m.passi[indice].durata * 1000) {
    const durata = m.passi[indice].durata * 1000;
    svolti.push(durata);
    resto -= durata;
    indice++;
  }
  if (indice === m.indice) return m;
  if (indice >= m.passi.length) return { ...m, indice, svolti, stato: 'finito', base: 0, da: null };
  return { ...m, indice, svolti, base: resto, da: ora };
}

export function avvia(m: Motore, ora: number): Motore {
  return m.stato === 'pronto' || m.stato === 'pausa' ? { ...m, stato: 'corsa', da: ora } : m;
}

export function pausa(m: Motore, ora: number): Motore {
  const n = aggiorna(m, ora);
  return n.stato === 'corsa' ? { ...n, stato: 'pausa', base: nelPasso(n, ora), da: null } : n;
}

export function salta(m: Motore, ora: number): Motore {
  const n = aggiorna(m, ora);
  // Se il tratto è scaduto proprio adesso, il cambio è già avvenuto.
  if (n.indice !== m.indice || (n.stato !== 'corsa' && n.stato !== 'pausa')) return n;
  const svolti = [...n.svolti, nelPasso(n, ora)];
  const indice = n.indice + 1;
  if (indice >= n.passi.length) return { ...n, indice, svolti, stato: 'finito', base: 0, da: null };
  return { ...n, indice, svolti, base: 0, da: n.stato === 'corsa' ? ora : null };
}

const somma = (v: number[]) => v.reduce((a, b) => a + b, 0);

/** Valori da mostrare a schermo, in secondi interi. */
export function lettura(m: Motore, ora: number) {
  const fatto = nelPasso(m, ora);
  const passo: Passo | undefined = m.passi[m.indice];
  const restoPasso = passo ? Math.max(0, passo.durata * 1000 - fatto) : 0;
  const dopo = somma(m.passi.slice(m.indice + 1).map((p) => p.durata * 1000));
  return {
    passo,
    prossimo: m.passi[m.indice + 1] as Passo | undefined,
    resto: Math.ceil(restoPasso / 1000),
    trascorso: Math.floor((somma(m.svolti) + fatto) / 1000),
    mancano: Math.ceil((restoPasso + dopo) / 1000),
  };
}

export function svoltoPerAttivita(m: Motore, ora: number, quante: number): number[] {
  const tot = new Array<number>(quante).fill(0);
  m.svolti.forEach((ms, i) => { tot[m.passi[i].attivita] += ms / 1000; });
  const corrente = m.passi[m.indice];
  if (corrente) tot[corrente.attivita] += nelPasso(m, ora) / 1000;
  return tot;
}

/** Prepara la scheda da mostrare nel Riepilogo. */
export function riepiloga(a: Allenamento, m: Motore, ora: number, inizio: number, id: string): Svolto {
  const completato = m.stato === 'finito';
  const intero = (i: number) => i < m.svolti.length && m.svolti[i] >= m.passi[i].durata * 1000;
  const ripetute = new Map<string, boolean>();
  const fasi = new Map<number, boolean>();
  m.passi.forEach((p, i) => {
    fasi.set(p.attivita, (fasi.get(p.attivita) ?? true) && intero(i));
    if (p.ripetizione) {
      const chiave = `${p.attivita}/${p.ripetizione}`;
      ripetute.set(chiave, (ripetute.get(chiave) ?? true) && intero(i));
    }
  });
  const contaVere = (v: Iterable<boolean>) => Array.from(v).filter(Boolean).length;
  const per = svoltoPerAttivita(m, ora, a.attivita.length);
  const corrente = m.passi[m.indice];
  return {
    id,
    allenamentoId: a.id,
    nome: a.nome,
    attivita: a.attivita,
    data: new Date(inizio).toISOString(),
    durataPrevista: somma(m.passi.map((p) => p.durata)),
    durataSvolta: Math.floor(somma(per) + 1e-6),
    svoltoPerAttivita: per,
    ripetuteFatte: contaVere(ripetute.values()),
    ripetuteTotali: ripetute.size,
    fasiFatte: contaVere(fasi.values()),
    completato,
    esito: completato || !corrente
      ? 'Allenamento portato a termine'
      : corrente.ripetizione
        ? `Fermato durante la ${corrente.ripetizione}ª ripetuta`
        : `Fermato durante: ${corrente.descrizione}`,
    note: '',
  };
}
