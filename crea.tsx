import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Bottone, Campo, Interruttore, SceltaDurata, Schermata, stili, T } from '../componenti/base';
import { SceltaCartella } from '../componenti/Cartelle';
import { ElencoAttivita } from '../componenti/ElencoAttivita';
import { avvisa, chiedi, Foglio, useTastoIndietro } from '../componenti/finestre';
import { Icona } from '../componenti/icone';
import { durataTotale, nomeAttivita, nomeProgressivo, nuovoId } from '../lib/allenamenti';
import { CARTELLA_PREDEFINITA, leggiDati, salvaAllenamento, trovaAllenamento } from '../lib/archivio';
import { mmss, parlata } from '../lib/formato';
import type { Allenamento, Attivita, AttivitaFissa, FaseSingola } from '../lib/tipi';
import { C, F } from '../tema';

function bozzaNuova(): Allenamento {
  const { impostazioni, allenamenti } = leggiDati();
  return {
    id: nuovoId(),
    nome: nomeProgressivo(allenamenti),
    cartella: CARTELLA_PREDEFINITA,
    creato: new Date().toISOString(),
    attivita: [
      { id: nuovoId(), tipo: 'riscaldamento', durata: impostazioni.riscaldamento },
      { id: nuovoId(), tipo: 'defaticamento', durata: impostazioni.defaticamento },
    ],
  };
}

export default function Crea() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [iniziale] = useState(() => trovaAllenamento(id) ?? bozzaNuova());
  const [bozza, setBozza] = useState(iniziale);
  const [aperta, setAperta] = useState<AttivitaFissa | FaseSingola | null>(null);
  const [salva, setSalva] = useState(false);
  const campoNome = useRef<ComponentRef<typeof TextInput>>(null);
  const totale = durataTotale(bozza.attivita);
  const nome = bozza.nome.trim();

  const indietro = useCallback(async () => {
    const modificato = JSON.stringify(bozza) !== JSON.stringify(iniziale);
    if (!modificato || await chiedi({
      titolo: 'Uscire senza salvare?', testo: 'Le modifiche a questo allenamento andranno perse.', ok: 'Esci', annulla: 'Resta', pericolo: true,
    })) router.back();
  }, [bozza, iniziale]);
  useTastoIndietro(indietro);

  const metti = (attivita: Attivita[]) => setBozza((b) => ({ ...b, attivita }));
  const conferma = (a: AttivitaFissa | FaseSingola) => {
    const c = bozza.attivita;
    // Le attività nuove entrano sempre prima del defaticamento.
    metti(c.some((x) => x.id === a.id) ? c.map((x) => (x.id === a.id ? a : x)) : [...c.slice(0, -1), a, c[c.length - 1]]);
    setAperta(null);
  };

  return (
    <View style={{ flex: 1 }}>
      <Schermata
        titolo={id ? 'MODIFICA ALLENAMENTO' : 'NUOVO ALLENAMENTO'} indietro={indietro}
        fondo={
          <View style={{ gap: 10 }}>
            <View style={[stili.rigaTra, { paddingHorizontal: 4 }]}>
              <T c={C.testo2}>Durata totale</T>
              <T f="grassetto" s={16}>{mmss(totale)}</T>
            </View>
            <Bottone testo="Salva" disabilitato={totale === 0} onPress={() => { campoNome.current?.blur(); setSalva(true); }} />
          </View>
        }
      >
        <View style={[stili.card, s.nome]}>
          <T f="semi" s={12.5} c={C.testo2} style={{ letterSpacing: 0.8 }}>NOME</T>
          <TextInput
            ref={campoNome} accessibilityLabel="Nome dell'allenamento" value={bozza.nome} maxLength={40} selectTextOnFocus
            onChangeText={(t) => setBozza((b) => ({ ...b, nome: t }))} selectionColor={C.azione} style={s.campoNome}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Modifica nome" hitSlop={12} onPress={() => campoNome.current?.focus()}>
            <Icona nome="matita" colore={C.testo2} misura={20} />
          </Pressable>
        </View>

        <ElencoAttivita
          attivita={bozza.attivita} onRiordina={metti}
          onTocca={(a) => { if (a.tipo !== 'ripetizioni') setAperta(a); }}
        />

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            accessibilityRole="button" style={[s.aggiungi, { backgroundColor: C.arancio.riga }]}
            onPress={() => setAperta({ id: nuovoId(), tipo: 'singola', nome: 'Recupero', durata: 60 })}
          >
            <T f="grassetto" c={C.arancio.testo}>+ Fase singola</T>
          </Pressable>
          <Pressable
            accessibilityRole="button" style={[s.aggiungi, { backgroundColor: C.verde.riga }]}
            onPress={() => { void avvisa('In arrivo', 'Fartlek e piramide si aggiungono nella prossima fase, dopo la prova con le fasi singole.'); }}
          >
            <T f="grassetto" c={C.verde.testo}>+ Ripetizioni</T>
          </Pressable>
        </View>
        <T s={14} c={C.testo2} style={{ textAlign: 'center' }}>Le nuove attività entrano prima del defaticamento</T>
      </Schermata>

      {aperta ? (
        <ModificaFase
          key={aperta.id} fase={aperta} nuova={!bozza.attivita.some((x) => x.id === aperta.id)}
          chiudi={() => setAperta(null)} conferma={conferma}
          elimina={() => { metti(bozza.attivita.filter((x) => x.id !== aperta.id)); setAperta(null); }}
        />
      ) : null}

      {salva ? (
        <Foglio titolo="SALVA ALLENAMENTO" chiudi={() => setSalva(false)}>
          <Campo etichetta="Nome" value={bozza.nome} maxLength={40} onChangeText={(t) => setBozza((b) => ({ ...b, nome: t }))} style={{ borderColor: C.testo }} />
          <View style={{ gap: 8 }}>
            <T f="semi" s={14} c={C.testo2}>Salva in</T>
            <SceltaCartella scelta={bozza.cartella} onScegli={(cartella) => setBozza((b) => ({ ...b, cartella }))} />
          </View>
          <T s={13.5} c={C.testo2} style={{ lineHeight: 19 }}>
            “I miei allenamenti” è la cartella predefinita, nella memoria dell'app sul telefono.
          </T>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Bottone testo="Annulla" tipo="grigio" onPress={() => setSalva(false)} style={{ flex: 1 }} />
            <Bottone
              testo="Salva" disabilitato={!nome} style={{ flex: 1 }}
              onPress={() => { salvaAllenamento({ ...bozza, nome }); router.dismissTo('/salvati'); }}
            />
          </View>
        </Foglio>
      ) : null}
    </View>
  );
}

/** Finestra di una fase: solo la durata per quelle fisse; nome, durata e voce per le singole. */
function ModificaFase({ fase, nuova, chiudi, conferma, elimina }: {
  fase: AttivitaFissa | FaseSingola; nuova: boolean; chiudi: () => void;
  conferma: (a: AttivitaFissa | FaseSingola) => void; elimina: () => void;
}) {
  const singola = fase.tipo === 'singola';
  const [durata, setDurata] = useState(fase.durata);
  const [nome, setNome] = useState(singola ? fase.nome : '');
  const [voce, setVoce] = useState(singola && !!fase.messaggio);
  // null = testo proposto in automatico, che segue nome e durata.
  const [testo, setTesto] = useState<string | null>(singola ? fase.messaggio ?? null : null);
  const proposto = `Ora ${parlata(durata)} di ${nome.trim().toLowerCase() || 'corsa'}`;
  const messaggio = testo ?? proposto;

  const salva = () => conferma(singola
    ? { ...fase, durata, nome: nome.trim(), messaggio: voce && messaggio.trim() ? messaggio.trim() : undefined }
    : { ...fase, durata });

  return (
    <Foglio titolo={singola ? 'FASE SINGOLA' : nomeAttivita(fase).toUpperCase()} chiudi={chiudi}>
      {singola ? <Campo etichetta="Nome" value={nome} onChangeText={setNome} maxLength={30} selectTextOnFocus /> : null}
      <SceltaDurata durata={durata} minimo={singola ? 5 : 0} onCambia={setDurata} />
      {singola ? (
        <View style={stili.card}>
          <Interruttore titolo="Messaggio vocale" sotto="Scrivi cosa dirà la voce" attivo={voce} onCambia={setVoce} />
          {voce ? (
            <View style={{ paddingHorizontal: 15, paddingBottom: 15 }}>
              <Campo etichetta="All'inizio della fase" value={messaggio} onChangeText={setTesto} maxLength={120} style={{ backgroundColor: C.sfondo }} />
            </View>
          ) : null}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {singola && !nuova
          ? <Bottone testo="Elimina" tipo="pericolo" onPress={elimina} style={{ flex: 1 }} />
          : <Bottone testo="Annulla" tipo="grigio" onPress={chiudi} style={{ flex: 1 }} />}
        <Bottone testo={nuova ? 'Aggiungi' : 'Conferma'} disabilitato={singola && !nome.trim()} onPress={salva} style={{ flex: 1 }} />
      </View>
    </Foglio>
  );
}

const s = StyleSheet.create({
  nome: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 15, minHeight: 54, borderRadius: 18 },
  campoNome: { flex: 1, minWidth: 0, fontFamily: F.numero, fontSize: 25, color: C.testo, paddingVertical: 6 },
  aggiungi: {
    flex: 1, minHeight: 52, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: '#BFC2BB',
    alignItems: 'center', justifyContent: 'center',
  },
});
