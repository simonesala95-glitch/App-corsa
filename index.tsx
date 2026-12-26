import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { stili, T } from '../componenti/base';
import { Icona, Striscia } from '../componenti/icone';
import { durataTotale } from '../lib/allenamenti';
import { svoltiRecenti, ultimoUsato, useDati } from '../lib/archivio';
import { dataCorta, plurale } from '../lib/formato';
import { C } from '../tema';

export default function Home() {
  const bordi = useSafeAreaInsets();
  const dati = useDati();
  const ultimo = ultimoUsato(dati);
  const recente = svoltiRecenti(dati)[0];
  const archivio = recente
    ? `Archivio · ${plurale(dati.svolti.length, 'corsa', 'corse')} · ultima il ${dataCorta(recente.data)}`
    : 'Archivio · nessuna corsa ancora';

  return (
    <View style={{ flex: 1, backgroundColor: C.sfondo }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: bordi.top + 12, paddingBottom: bordi.bottom + 24 }}
      >
        <View style={stili.rigaTra}>
          <T f="semi" s={13.5} c={C.testo2} style={{ letterSpacing: 1.4 }}>CORSA A INTERVALLI</T>
          <Pressable accessibilityRole="button" accessibilityLabel="Impostazioni" onPress={() => router.push('/impostazioni')} style={s.ingranaggio}>
            <Icona nome="ingranaggio" misura={26} spessore={1.8} />
          </Pressable>
        </View>

        <View style={{ marginTop: 14, marginBottom: 16 }}>
          <T f="titolo" s={70} c={C.blu.scuro} style={s.motto}>CORRI.</T>
          <T f="titolo" s={70} c={C.arancio.scuro} style={[s.motto, { marginLeft: 22 }]}>SPINGI.</T>
          <T f="titolo" s={70} c={C.verde.scuro} style={[s.motto, { marginLeft: 44 }]}>RIPETI.</T>
        </View>
        <View style={{ paddingHorizontal: 4 }}><Striscia /></View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 18 }}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/crea')} style={[s.riquadro, { backgroundColor: C.blu.scuro }]}>
            <View style={s.iconaBianca}><Icona nome="piu" colore={C.blu.scuro} /></View>
            <T f="grassetto" s={18} c={C.suScuro} style={{ lineHeight: 22 }}>{'Crea il tuo\nallenamento'}</T>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/salvati')} style={[s.riquadro, { backgroundColor: C.verde.scuro }]}>
            <View style={s.iconaBianca}><Icona nome="elenco" colore={C.verde.scuro} /></View>
            <T f="grassetto" s={18} c={C.suScuro} style={{ lineHeight: 22 }}>{'Allenamenti\nsalvati'}</T>
          </Pressable>
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.push('/archivio')} style={[stili.card, s.archivio]}>
          <View style={s.iconaGrigia}><Icona nome="calendario" misura={22} /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <T f="grassetto" s={17}>I miei allenamenti</T>
            <T s={13.5} c={C.testo2}>{archivio}</T>
          </View>
          <Icona nome="avanti" colore={C.testo2} misura={22} />
        </Pressable>

        <View style={{ flex: 1, minHeight: 24 }} />

        <Pressable
          accessibilityRole="button" style={({ pressed }) => [s.parti, pressed && { opacity: 0.85 }]}
          onPress={() => (ultimo ? router.push({ pathname: '/allenamento', params: { id: ultimo.id } }) : router.push('/salvati'))}
        >
          <View style={s.tondo}><Icona nome="play" colore={C.azione} misura={22} /></View>
          <View style={{ flex: 1 }}>
            <T f="titolo" s={30} c={C.suScuro} style={{ lineHeight: 30 }}>{'FAI PARTIRE IL TUO\nALLENAMENTO'}</T>
            <T s={14.5} c="#FFE3D6" numberOfLines={1}>
              {ultimo
                ? `Ultimo: ${ultimo.nome} · ${Math.max(1, Math.round(durataTotale(ultimo.attivita) / 60))} min`
                : 'Scegli tra quelli salvati'}
            </T>
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  ingranaggio: { width: 48, height: 48, borderRadius: 14, backgroundColor: C.grigio, alignItems: 'center', justifyContent: 'center' },
  motto: { lineHeight: 62, height: 62 },
  riquadro: { flex: 1, minHeight: 141, borderRadius: 24, padding: 16, justifyContent: 'space-between' },
  iconaBianca: { width: 43, height: 43, borderRadius: 13, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  iconaGrigia: { width: 43, height: 43, borderRadius: 13, backgroundColor: C.grigio, alignItems: 'center', justifyContent: 'center' },
  archivio: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginTop: 18, borderRadius: 22 },
  parti: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: C.azione, borderRadius: 28, paddingHorizontal: 20, minHeight: 112, paddingVertical: 14 },
  tondo: { width: 61, height: 61, borderRadius: 31, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', paddingLeft: 2 },
});
