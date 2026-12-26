import assert from 'node:assert/strict';
import { test } from 'node:test';
import { durataTotale, espandi, etichettaTipo, nomeProgressivo, sottotitolo, sposta } from '../src/lib/allenamenti';
import { breve, mmss, parlata } from '../src/lib/formato';
import { aggiorna, avvia, lettura, pausa, preparaMotore, riepiloga, salta } from '../src/lib/motore';
import type { Allenamento, Attivita, MessaggiVoce } from '../src/lib/tipi';

const muta: MessaggiVoce = { attivi: false, inizio: '', forte: '', piano: '' };
const risc: Attivita = { id: 'r', tipo: 'riscaldamento', durata: 300 };
const defa: Attivita = { id: 'd', tipo: 'defaticamento', durata: 300 };
const rec = (id: string): Attivita => ({ id, tipo: 'singola', nome: 'Recupero', durata: 60 });
const fartlek: Attivita = {
  id: 'f', tipo: 'ripetizioni', modo: 'fartlek', ripetizioni: 8, forte: 30, piano: 40, voce: muta,
};
const piramide: Attivita = {
  id: 'p', tipo: 'ripetizioni', modo: 'piramide', discesa: true, voce: muta,
  gradini: [{ forte: 60, piano: 60 }, { forte: 120, piano: 60 }, { forte: 180, piano: 60 }],
};
const all = (attivita: Attivita[]): Allenamento => ({ id: 'a', nome: 'Prova', cartella: 'x', creato: '', attivita });
const ripetute = all([risc, rec('1'), fartlek, rec('2'), defa]);
const semplice = all([risc, rec('1'), defa]);

test('durate come nelle immagini: 21:20, 9:20 e 13:00', () => {
  assert.equal(mmss(durataTotale(ripetute.attivita)), '21:20');
  assert.equal(mmss(durataTotale([fartlek])), '9:20');
  assert.equal(mmss(durataTotale([piramide])), '13:00');
  assert.equal(espandi([piramide]).at(-1)?.parte, 'forte');
});

test('testi', () => {
  assert.equal(sottotitolo(ripetute.attivita), '5 fasi · 8 ripetizioni');
  assert.equal(sottotitolo([risc, piramide, defa]), '3 fasi · piramide da 5 gradini');
  assert.equal(etichettaTipo([piramide, fartlek]), 'Piramide');
  assert.equal(breve(90), '1′30″');
  assert.equal(parlata(90), '1 minuto e 30 secondi');
  assert.equal(mmss(3900), '1:05:00');
  assert.equal(nomeProgressivo([{ ...semplice, nome: 'Allenamento 02' }]), 'Allenamento 03');
  assert.deepEqual(sposta([1, 2, 3], 0, 2), [2, 3, 1]);
});

test('i tratti a durata zero vengono saltati', () => {
  assert.equal(espandi([{ id: 'r', tipo: 'riscaldamento', durata: 0 }, rec('1')]).length, 1);
});

test('schermata 7: a 8:32 mancano 12:48, ripetizione 3 forte, 0:18', () => {
  const m = aggiorna(avvia(preparaMotore(ripetute), 0), 512_000);
  const l = lettura(m, 512_000);
  assert.equal(mmss(l.trascorso), '8:32');
  assert.equal(mmss(l.mancano), '12:48');
  assert.equal(l.passo?.ripetizione, 3);
  assert.equal(l.passo?.parte, 'forte');
  assert.equal(l.resto, 18);
  assert.equal(l.prossimo?.descrizione, '40″ piano');
});

test('nessuna deriva con aggiornamenti irregolari', () => {
  let m = avvia(preparaMotore(semplice), 1000);
  let ora = 1000;
  while (m.stato === 'corsa') { ora += 137; m = aggiorna(m, ora); }
  assert.ok(ora - 1000 >= 660_000 && ora - 1000 < 660_137);
});

test('la pausa ferma il tempo e la ripresa continua da lì', () => {
  let m = pausa(avvia(preparaMotore(semplice), 0), 10_400);
  assert.equal(lettura(m, 999_999).trascorso, 10);
  m = avvia(m, 1_000_000);
  assert.equal(lettura(m, 1_000_600).trascorso, 11);
});

test('dopo un lungo blocco del telefono riprende dalla fase giusta', () => {
  const m = aggiorna(avvia(preparaMotore(semplice), 0), 365_000);
  assert.equal(m.indice, 2);
  assert.equal(lettura(m, 365_000).resto, 295);
});

test('salta: il tempo saltato non conta, anche in pausa', () => {
  let m = salta(avvia(preparaMotore(semplice), 0), 10_000);
  assert.equal(m.indice, 1);
  m = salta(pausa(m, 15_000), 20_000);
  assert.equal(m.stato, 'pausa');
  assert.equal(lettura(m, 20_000).trascorso, 15);
  m = salta(m, 21_000);
  const r = riepiloga(semplice, m, 21_000, 0, 'x');
  assert.equal(r.completato, true);
  assert.equal(r.durataSvolta, 15);
  assert.equal(r.fasiFatte, 0);
});

test('riepilogo di un allenamento interrotto e di uno completato', () => {
  const t = (300 + 60 + 5 * 70 + 20) * 1000;
  const r = riepiloga(ripetute, aggiorna(avvia(preparaMotore(ripetute), 0), t), t, 0, 'x');
  assert.equal(r.ripetuteFatte, 5);
  assert.equal(r.ripetuteTotali, 8);
  assert.equal(r.esito, 'Fermato durante la 6ª ripetuta');
  assert.equal(r.completato, false);
  const f = riepiloga(ripetute, aggiorna(avvia(preparaMotore(ripetute), 0), 2e6), 2e6, 0, 'y');
  assert.equal(f.durataSvolta, 1280);
  assert.equal(f.ripetuteFatte, 8);
  assert.equal(f.fasiFatte, 5);
});
