// Pannelli dal basso, finestre di conferma e gestione del tasto "indietro" di Android.
import { useFocusEffect } from 'expo-router';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alErrore } from '../lib/archivio';
import { C } from '../tema';
import { Bottone, T } from './base';

/** Il tasto indietro del telefono fa la stessa cosa della freccia in alto. */
export function useTastoIndietro(azione: () => void) {
  useFocusEffect(useCallback(() => {
    const s = BackHandler.addEventListener('hardwareBackPress', () => { azione(); return true; });
    return () => s.remove();
  }, [azione]));
}

/** Pannello che sale dal basso. Va messo come ultimo elemento della schermata. */
export function Foglio({ titolo, chiudi, children }: { titolo: string; chiudi: () => void; children: ReactNode }) {
  const bordi = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  useEffect(() => {
    const s = BackHandler.addEventListener('hardwareBackPress', () => { chiudi(); return true; });
    return () => s.remove();
  }, [chiudi]);
  return (
    <KeyboardAvoidingView behavior="padding" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]}>
      <Pressable accessibilityLabel="Chiudi" onPress={chiudi} style={[StyleSheet.absoluteFill, { backgroundColor: C.velo }]} />
      <View style={[stili.foglio, { maxHeight: height - bordi.top - 24 }]}>
        <View style={stili.maniglia} />
        <ScrollView
          style={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: bordi.bottom + 24, gap: 18 }}
        >
          <T accessibilityRole="header" f="titolo" s={34} numberOfLines={1} adjustsFontSizeToFit>{titolo}</T>
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

interface Domanda { titolo: string; testo: string; ok: string; annulla?: string; pericolo?: boolean }
let mostra: (d: Domanda & { risposta: (v: boolean) => void }) => void = () => {};

/** Chiede conferma e risponde true/false. */
export const chiedi = (d: Domanda) => new Promise<boolean>((risposta) => mostra({ annulla: 'Annulla', ...d, risposta }));
export const avvisa = (titolo: string, testo: string) => chiedi({ titolo, testo, ok: 'Ho capito', annulla: '' });

/** Presente una sola volta, sopra tutte le schermate. */
export function FinestraConferma() {
  const [d, setD] = useState<(Domanda & { risposta: (v: boolean) => void }) | null>(null);
  const rispondi = useCallback((v: boolean) => { setD(null); d?.risposta(v); }, [d]);
  useEffect(() => {
    mostra = setD;
    alErrore((m) => { void avvisa('Attenzione', m); });
  }, []);
  useEffect(() => {
    if (!d) return;
    const s = BackHandler.addEventListener('hardwareBackPress', () => { rispondi(false); return true; });
    return () => s.remove();
  }, [d, rispondi]);
  if (!d) return null;
  return (
    <View accessibilityViewIsModal style={[StyleSheet.absoluteFill, stili.velo]}>
      <View style={stili.finestra}>
        <T f="titolo" s={28}>{d.titolo}</T>
        <T s={16} c={C.testo2} style={{ lineHeight: 23 }}>{d.testo}</T>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
          {d.annulla ? <Bottone testo={d.annulla} tipo="grigio" onPress={() => rispondi(false)} style={{ flex: 1 }} /> : null}
          <Bottone testo={d.ok} tipo={d.pericolo ? 'pericolo' : 'pieno'} onPress={() => rispondi(true)} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  );
}

const stili = StyleSheet.create({
  foglio: { backgroundColor: C.sfondo, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 12 },
  maniglia: { width: 40, height: 5, borderRadius: 3, backgroundColor: '#BFC2BB', alignSelf: 'center', marginBottom: 20 },
  velo: { backgroundColor: C.velo, justifyContent: 'center', padding: 24 },
  finestra: { backgroundColor: C.card, borderRadius: 24, padding: 22, gap: 8, width: '100%', maxWidth: 420, alignSelf: 'center' },
});
