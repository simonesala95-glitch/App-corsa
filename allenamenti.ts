import { breve, parlata, plurale } from './formato';
import type { Allenamento, Attivita, AttivitaFissa, Passo, Piramide } from './tipi';

let contatore = 0;
export const nuovoId = () =>
  `${Date.now().toString(36)}-${(contatore++).toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Riscaldamento e defaticamento: sempre presenti, si cambia solo la durata. */
export const eFissa = (a: Attivita): a is AttivitaFissa => a.tipo === 'riscaldamento' || a.tipo === 'defaticamento';

/** Gradini della piramide compresa l'eventuale discesa automatica (1-2-3 → 1-2-3-2-1). */
export function gradiniCompleti(p: Piramide) {
  return p.discesa ? [...p.gradini, ...p.gradini.slice(0, -1).reverse()] : p.gradini;
}

/** Trasforma le attività nella sequenza di tratti che il timer esegue. */
export function espandi(attivita: Attivita[]): Passo[] {
  const passi: Passo[] = [];
  attivita.forEach((a, indice) => {
    if (eFissa(a)) {
      const nome = nomeAttivita(a);
      passi.push({
        attivita: indice, tipo: a.tipo, etichetta: nome.toUpperCase(), descrizione: nome,
        durata: a.durata, messaggio: `${nome}, ${parlata(a.durata)}`,
      });
    } else if (a.tipo === 'singola') {
      passi.push({
        attivita: indice, tipo: a.tipo, etichetta: a.nome.toUpperCase(), descrizione: a.nome,
        durata: a.durata, messaggio: a.messaggio?.trim() || `${a.nome}, ${parlata(a.durata)}`,
      });
    } else {
      const giri = a.modo === 'fartlek'
        ? Array.from({ length: a.ripetizioni }, () => ({ forte: a.forte, piano: a.piano }))
        : gradiniCompleti(a);
      const testo = (parte: 'forte' | 'piano') =>
        (a.voce.attivi && a.voce[parte].trim()) || (parte === 'forte' ? 'Forte' : 'Piano');
      giri.forEach((g, i) => {
        const inizio = i === 0 && a.voce.attivi ? a.voce.inizio.trim() : '';
        const tratto = (parte: 'forte' | 'piano', messaggio: string) =>
          passi.push({
            attivita: indice, tipo: a.tipo, etichetta: `RIPETIZIONI · ${parte.toUpperCase()}`,
            descrizione: `${breve(g[parte])} ${parte}`, durata: g[parte], parte,
            ripetizione: i + 1, ripetizioni: giri.length, messaggio,
          });
        tratto('forte', inizio ? `${inizio}. ${testo('forte')}` : testo('forte'));
        // Nella piramide dopo l'ultimo forte non c'è il piano.
        if (a.modo === 'fartlek' || i < giri.length - 1) tratto('piano', testo('piano'));
      });
    }
  });
  return passi.filter((p) => p.durata > 0);
}

export const durataTotale = (attivita: Attivita[]) => espandi(attivita).reduce((t, p) => t + p.durata, 0);
export const durataAttivita = (a: Attivita) => durataTotale([a]);

export function nomeAttivita(a: Attivita): string {
  if (eFissa(a)) return a.tipo === 'riscaldamento' ? 'Riscaldamento' : 'Defaticamento';
  if (a.tipo === 'singola') return a.nome;
  if (a.modo === 'fartlek') return `Fartlek ${a.ripetizioni} × ${breve(a.forte)} forte + ${breve(a.piano)} piano`;
  return `Piramide ${gradiniCompleti(a).map((g) => breve(g.forte)).join(' – ')}`;
}

/** Es. "5 fasi · 8 ripetizioni" o "3 fasi · piramide da 5 gradini". */
export function sottotitolo(attivita: Attivita[]): string {
  const parti = [plurale(attivita.length, 'fase', 'fasi')];
  const ripetizioni = attivita.reduce(
    (n, a) => n + (a.tipo === 'ripetizioni' && a.modo === 'fartlek' ? a.ripetizioni : 0), 0);
  if (ripetizioni > 0) parti.push(plurale(ripetizioni, 'ripetizione', 'ripetizioni'));
  for (const a of attivita)
    if (a.tipo === 'ripetizioni' && a.modo === 'piramide') parti.push(`piramide da ${gradiniCompleti(a).length} gradini`);
  return parti.join(' · ');
}

/** Etichetta dell'archivio: il primo tipo di ripetizioni presente. */
export function etichettaTipo(attivita: Attivita[]): string {
  for (const a of attivita) if (a.tipo === 'ripetizioni') return a.modo === 'fartlek' ? 'Fartlek' : 'Piramide';
  return 'Fasi singole';
}

/** "Allenamento 04": il primo numero libero a partire da quanti ne sono già salvati. */
export function nomeProgressivo(allenamenti: Allenamento[]): string {
  const usati = new Set(allenamenti.map((a) => a.nome.trim().toLowerCase()));
  let n = allenamenti.length + 1;
  const nome = () => `Allenamento ${String(n).padStart(2, '0')}`;
  while (usati.has(nome().toLowerCase())) n++;
  return nome();
}

/** Sposta un elemento da una posizione a un'altra. */
export function sposta<T>(lista: T[], da: number, a: number): T[] {
  const copia = [...lista];
  const [x] = copia.splice(da, 1);
  copia.splice(a, 0, x);
  return copia;
}
