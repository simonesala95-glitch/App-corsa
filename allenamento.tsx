import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Barra, Schermata, stili, T } from '../componenti/base';
import { chiedi, useTastoIndietro } from '../componenti/finestre';
import { Icona, type NomeIcona } from '../componenti/icone';
import { trovaAllenamento } from '../lib/archivio';
import { annulla, avvia, interrompi, pausa, prepara, salta, useCorsa } from '../lib/corsa';
import { mmss } from '../lib/formato';
import { lettura, svoltoPerAttivita } from '../lib/motore';
import { C, coloreTipo } from '../tema';

export default function InCorso() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const corsa = useCorsa();
  const [stopPremuto, setStopPremuto] = useState(false);
  // Finché non c'è il funzionamento a schermo spento, lo schermo resta sempre acceso.
  useEffect(() => {
    void activateKeepAwakeAsync('corsa').catch(() => {});
    return () => { void deactivateKeepAwake('corsa').catch(() => {}); };
  }, []);

  useEffect(() => {
    const a = trovaAllenamento(id);
    if (!a) { router.dismissTo('/salvati'); return; }
    prepara(a);
    return annulla;
  }, [id]);

  const stato = corsa?.motore.stato;
  useEffect(() => { if (stato === 'finito') router.replace('/riepilogo'); }, [stato]);
  useEffect(() => {
    if (!stopPremuto) return;
    const t = setTimeout(() => setStopPremuto(false), 2000);
    return () => clearTimeout(t);
  }, [stopPremuto]);

  const iniziato = stato === 'corsa' || stato === 'pausa';
  const indietro = useCallback(async () => {
    if (!iniziato || await chiedi({
      titolo: 'Uscire dall\'allenamento?', testo: 'Questa corsa non verrà salvata. Per conservarla usa il bottone Stop.', ok: 'Esci', annulla: 'Continua', pericolo: true,
    })) router.back();
  }, [iniziato]);
  useTastoIndietro(indietro);

  if (!corsa) return <Schermata titolo="" indietro={indietro}>{null}</Schermata>;
  const { allenamento, motore, ora } = corsa;
  const { passo, prossimo, resto, trascorso, mancano } = lettura(motore, ora);
  const colore = coloreTipo(passo?.tipo ?? 'defaticamento');
  const tempo = mmss(passo ? resto : 0);

  const stop = () => {
    if (!stopPremuto) { setStopPremuto(true); return; }
    interrompi();
    router.replace('/riepilogo');
  };

  return (
    <Schermata
      titolo={allenamento.nome} titoloSemplice indietro={indietro} scorre={false}
      fondo={
        <View style={{ gap: 18 }}>
          <View style={[stili.card, stili.rigaTra, { paddingHorizontal: 18, minHeight: 67 }]}>
            <View style={{ flex: 1, gap: 2 }}>
              <T f="semi" s={12} c={C.testo2} style={{ letterSpacing: 0.8 }}>POI</T>
              <T f="semi" s={17} numberOfLines={1}>{prossimo ? prossimo.descrizione : 'Fine allenamento'}</T>
            </View>
            {prossimo ? <T f="numero" s={32} c={C.testo2}>{mmss(prossimo.durata)}</T> : null}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 24 }}>
            <Tondo
              nome={stopPremuto ? 'Premi di nuovo per terminare' : 'Stop (2×)'} icona="stop" onPress={stop} spento={!iniziato}
              sfondo={C.stop} colore={C.suScuro} evidenza={stopPremuto}
            />
            <Pressable
              accessibilityRole="button" accessibilityLabel={stato === 'corsa' ? 'Pausa' : 'Play'}
              onPress={stato === 'corsa' ? pausa : avvia} style={({ pressed }) => [s.centrale, pressed && { opacity: 0.8 }]}
            >
              <Icona nome={stato === 'corsa' ? 'pausa' : 'play'} colore={C.suScuro} misura={34} />
            </Pressable>
            <Tondo nome="Salta" icona="salta" onPress={salta} spento={!iniziato} sfondo={C.grigioScuro} colore={C.testo} />
          </View>
        </View>
      }
    >
      <Barra attivita={allenamento.attivita} svolto={svoltoPerAttivita(motore, ora, allenamento.attivita.length)} alta={9} />
      <View style={stili.rigaTra}>
        <T s={13.5} c={C.testo2}>Trascorso {mmss(trascorso)}</T>
        <T s={13.5} c={C.testo2}>Mancano {mmss(mancano)}</T>
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={[s.etichetta, { backgroundColor: colore.scuro }]}>
          <T f="semi" s={15} c={C.suScuro} numberOfLines={1} style={{ letterSpacing: 1.2 }}>{passo?.etichetta ?? 'FINE'}</T>
        </View>
        <T
          f="titolo" s={tempo.length > 5 ? 116 : tempo.length > 4 ? 148 : 184} numberOfLines={1} adjustsFontSizeToFit
          maxFontSizeMultiplier={1} accessibilityRole="timer" style={{ textAlign: 'center' }}
        >
          {tempo}
        </T>
        {passo?.ripetizione ? (
          <View style={{ alignItems: 'center', gap: 12, alignSelf: 'stretch' }}>
            <T f="semi" s={20}>Ripetizione {passo.ripetizione} di {passo.ripetizioni}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
              {Array.from({ length: passo.ripetizioni ?? 0 }, (_, i) => (
                <View
                  key={i} style={{
                    width: 22, height: 6, borderRadius: 3,
                    backgroundColor: i + 1 < passo.ripetizione! ? C.verde.pieno : i + 1 === passo.ripetizione ? '#6FCDB2' : C.grigioScuro,
                  }}
                />
              ))}
            </View>
          </View>
        ) : null}
        {stato === 'pausa' ? <T f="semi" s={17} c={C.azione} style={{ marginTop: 12 }}>In pausa</T> : null}
      </View>
    </Schermata>
  );
}

function Tondo({ nome, icona, onPress, spento, sfondo, colore, evidenza }: {
  nome: string; icona: NomeIcona; onPress: () => void; spento: boolean; sfondo: string; colore: string; evidenza?: boolean;
}) {
  return (
    <View style={{ width: 96, alignItems: 'center', gap: 6, opacity: spento ? 0.4 : 1 }}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={nome} onPress={onPress} disabled={spento}
        style={({ pressed }) => [s.tondo, { backgroundColor: sfondo }, evidenza && s.evidenza, pressed && { opacity: 0.8 }]}
      >
        <Icona nome={icona} colore={colore} misura={22} />
      </Pressable>
      <T f="semi" s={12.5} c={evidenza ? C.stop : C.testo2} style={{ textAlign: 'center', minHeight: 34 }}>{nome}</T>
    </View>
  );
}

const s = StyleSheet.create({
  etichetta: { borderRadius: 17, paddingHorizontal: 16, paddingVertical: 7, maxWidth: '100%' },
  centrale: { width: 88, height: 88, borderRadius: 44, backgroundColor: C.testo, alignItems: 'center', justifyContent: 'center' },
  tondo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  evidenza: { borderWidth: 4, borderColor: '#F2B8B3' },
});
