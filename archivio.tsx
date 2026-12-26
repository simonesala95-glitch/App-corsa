import { router } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Pillola, Schermata, stili, T } from '../componenti/base';
import { useTastoIndietro } from '../componenti/finestre';
import { etichettaTipo } from '../lib/allenamenti';
import { svoltiRecenti, useDati } from '../lib/archivio';
import { dataRiquadro, mmss } from '../lib/formato';
import { C } from '../tema';

export default function Archivio() {
  const elenco = svoltiRecenti(useDati());
  const indietro = useCallback(() => router.dismissTo('/'), []);
  useTastoIndietro(indietro);

  return (
    <Schermata titolo="I MIEI ALLENAMENTI" indietro={indietro}>
      {elenco.length === 0 ? (
        <T s={16} c={C.testo2} style={{ textAlign: 'center', paddingVertical: 60 }}>Qui troverai le corse che salvi alla fine di ogni allenamento.</T>
      ) : null}
      {elenco.map((x) => {
        const data = dataRiquadro(x.data);
        return (
          <Pressable
            key={x.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/riepilogo', params: { id: x.id } })}
            style={({ pressed }) => [stili.card, s.card, pressed && { backgroundColor: C.grigio }]}
          >
            <View style={s.data}>
              <T f="semi" s={11.5} c={C.testo2}>{data.giorno}</T>
              <T f="titolo" s={32} style={{ lineHeight: 34 }}>{data.numero}</T>
              <T f="grassetto" s={12} c={C.azione}>{data.mese}</T>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={[stili.rigaTra, { gap: 8 }]}>
                <T f="semi" s={16.5} numberOfLines={1} style={{ flex: 1 }}>{x.nome}</T>
                <T f="numero" s={26}>{mmss(x.durataSvolta)}</T>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                <Pillola testo={etichettaTipo(x.attivita)} sfondo={C.grigio} colore={C.testo} />
                <T f="semi" s={12.5} c={x.completato ? C.verde.scuro : '#B0400F'}>{x.completato ? 'Completato' : 'Interrotto'}</T>
              </View>
              <T s={13.5} c={C.testo2} numberOfLines={1}>{x.note.split('\n')[0] || 'Nessuna nota'}</T>
            </View>
          </Pressable>
        );
      })}
    </Schermata>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  data: { width: 59, minHeight: 74, borderRadius: 14, backgroundColor: C.grigio, alignItems: 'center', justifyContent: 'center' },
});
