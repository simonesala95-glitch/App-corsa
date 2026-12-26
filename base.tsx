// Mattoncini grafici usati da tutte le schermate.
import { type ReactNode, useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView, Pressable, ScrollView, type StyleProp, StyleSheet, Text, type TextProps, TextInput, type TextInputProps,
  type TextStyle, View, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Attivita } from '../lib/tipi';
import { durataAttivita } from '../lib/allenamenti';
import { mmss } from '../lib/formato';
import { C, coloreTipo, F } from '../tema';
import { Icona } from './icone';

/** Testo con il carattere giusto; `f` sceglie lo stile tra quelli del tema. */
export function T({ f = 'normale', s = 15, c = C.testo, style, ...altro }:
  TextProps & { f?: keyof typeof F; s?: number; c?: string }) {
  const inclinato = f === 'titolo' || f === 'numero';
  return (
    <Text
      maxFontSizeMultiplier={1.15}
      {...altro}
      style={[{ fontFamily: F[f], fontSize: s, color: c }, inclinato && stili.inclinato, style]}
    />
  );
}

/** Struttura comune: freccia indietro, titolo, contenuto che scorre e parte bassa fissa. */
export function Schermata({ titolo, titoloSemplice, indietro, children, fondo, scorre = true }: {
  titolo: string; titoloSemplice?: boolean; indietro: () => void; children: ReactNode; fondo?: ReactNode; scorre?: boolean;
}) {
  const bordi = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={[stili.schermata, { paddingTop: bordi.top + 12 }]}>
      <View style={stili.testata}>
        <Pressable accessibilityRole="button" accessibilityLabel="Indietro" onPress={indietro} hitSlop={6} style={stili.freccia}>
          <Icona nome="indietro" />
        </Pressable>
        <T
          accessibilityRole="header" f={titoloSemplice ? 'semi' : 'titolo'} s={titoloSemplice ? 18 : 34}
          numberOfLines={1} adjustsFontSizeToFit={!titoloSemplice} style={{ flex: 1 }}
        >
          {titolo}
        </T>
      </View>
      {scorre ? (
        <ScrollView
          style={{ flex: 1 }} contentContainerStyle={stili.contenuto}
          keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[stili.contenuto, { flex: 1 }]}>{children}</View>
      )}
      <View style={{ paddingHorizontal: 20, paddingTop: fondo ? 10 : 0, paddingBottom: bordi.bottom + (fondo ? 16 : 0) }}>
        {fondo}
      </View>
    </KeyboardAvoidingView>
  );
}

export function Bottone({ testo, onPress, tipo = 'pieno', style, disabilitato }: {
  testo: string; onPress: () => void; tipo?: 'pieno' | 'grigio' | 'pericolo' | 'verde'; style?: StyleProp<ViewStyle>; disabilitato?: boolean;
}) {
  const sfondo = { pieno: C.testo, grigio: C.grigio, pericolo: C.stop, verde: C.verde.scuro }[tipo];
  return (
    <Pressable
      accessibilityRole="button" onPress={onPress} disabled={disabilitato}
      style={({ pressed }) => [stili.bottone, { backgroundColor: sfondo, opacity: disabilitato ? 0.4 : pressed ? 0.8 : 1 }, style]}
    >
      <T f="semi" s={16.5} c={tipo === 'grigio' ? C.testo : C.suScuro} numberOfLines={1} adjustsFontSizeToFit>{testo}</T>
    </Pressable>
  );
}

/** Bottone + o −: un tocco cambia di un passo, tenendo premuto scorre veloce. */
function BottoneScorri({ segno, nome, onCambia }: { segno: '+' | '−'; nome: string; onCambia: () => void }) {
  const azione = useRef(onCambia);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => { azione.current = onCambia; });
  useEffect(() => () => clearInterval(timer.current), []);
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={`${segno === '+' ? 'Aumenta' : 'Diminuisci'} ${nome}`}
      onPress={() => azione.current()} delayLongPress={350}
      onLongPress={() => { clearInterval(timer.current); timer.current = setInterval(() => azione.current(), 90); }}
      onPressOut={() => clearInterval(timer.current)}
      style={({ pressed }) => [stili.scorri, pressed && { backgroundColor: C.grigioScuro }]}
    >
      <T f="medio" s={20}>{segno}</T>
    </Pressable>
  );
}

export function Contatore({ nome, valore, meno, piu }: { nome: string; valore: string; meno: () => void; piu: () => void }) {
  return (
    <View style={stili.contatore}>
      <BottoneScorri segno="−" nome={nome} onCambia={meno} />
      <T f="numero" s={30} style={{ minWidth: 64, textAlign: 'center' }}>{valore}</T>
      <BottoneScorri segno="+" nome={nome} onCambia={piu} />
    </View>
  );
}

/** Scelta di minuti e secondi, con il totale in grande. */
export function SceltaDurata({ durata, minimo, onCambia }: { durata: number; minimo: number; onCambia: (d: number) => void }) {
  const metti = (d: number) => onCambia(Math.min(3 * 3600, Math.max(minimo, d)));
  return (
    <View style={{ gap: 10 }}>
      <T f="titolo" s={64} style={{ textAlign: 'center' }}>{mmss(durata)}</T>
      <View style={stili.rigaTra}>
        <T f="medio" s={16}>Minuti</T>
        <Contatore nome="minuti" valore={String(Math.floor(durata / 60))} meno={() => { if (durata >= 60) metti(durata - 60); }} piu={() => metti(durata + 60)} />
      </View>
      <View style={stili.rigaTra}>
        <T f="medio" s={16}>Secondi</T>
        <Contatore nome="secondi" valore={String(durata % 60).padStart(2, '0')} meno={() => metti(durata - 5)} piu={() => metti(durata + 5)} />
      </View>
    </View>
  );
}

export function Campo({ etichetta, style, ...altro }: TextInputProps & { etichetta: string }) {
  return (
    <View style={{ gap: 8 }}>
      <T f="semi" s={14} c={C.testo2}>{etichetta}</T>
      <TextInput
        accessibilityLabel={etichetta} placeholderTextColor={C.testo2} selectionColor={C.azione}
        maxFontSizeMultiplier={1.15} {...altro} style={[stili.campo, style as StyleProp<TextStyle>]}
      />
    </View>
  );
}

/** Riga con casella arancione, come nelle immagini. */
export function Interruttore({ titolo, sotto, attivo, onCambia }: {
  titolo: string; sotto?: string; attivo: boolean; onCambia: (v: boolean) => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox" accessibilityLabel={titolo} accessibilityState={{ checked: attivo }} aria-checked={attivo}
      onPress={() => onCambia(!attivo)} style={stili.interruttore}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <T f="semi" s={16}>{titolo}</T>
        {sotto ? <T s={13} c={C.testo2}>{sotto}</T> : null}
      </View>
      <View style={[stili.casella, attivo && { backgroundColor: C.azione, borderColor: C.azione }]}>
        {attivo ? <Icona nome="spunta" colore={C.suScuro} misura={22} spessore={3.5} /> : null}
      </View>
    </Pressable>
  );
}

export function Pillola({ testo, sfondo, colore, style }: { testo: string; sfondo: string; colore: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[stili.pillola, { backgroundColor: sfondo }, style]}>
      <T f="semi" s={12.5} c={colore}>{testo}</T>
    </View>
  );
}

/**
 * Barra con un segmento per attività, lungo quanto la sua durata.
 * Con `svolto` (secondi per attività) colora solo la parte fatta.
 */
export function Barra({ attivita, svolto, spento = 'tenue', alta = 10 }: {
  attivita: Attivita[]; svolto?: number[]; spento?: 'tenue' | 'grigio'; alta?: number;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 2, height: alta, borderRadius: alta / 2, overflow: 'hidden' }}>
      {attivita.map((a, i) => {
        const durata = durataAttivita(a);
        if (durata <= 0) return null;
        const colore = coloreTipo(a.tipo);
        const quota = svolto ? Math.min(1, (svolto[i] ?? 0) / durata) : 1;
        return (
          <View key={a.id} style={{ flexGrow: durata, flexBasis: 0, backgroundColor: spento === 'grigio' ? C.grigioScuro : colore.sbiadito }}>
            <View style={{ width: `${quota * 100}%`, height: '100%', backgroundColor: colore.pieno }} />
          </View>
        );
      })}
    </View>
  );
}

export const stili = StyleSheet.create({
  inclinato: { paddingRight: 5, includeFontPadding: false },
  schermata: { flex: 1, backgroundColor: C.sfondo },
  testata: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, minHeight: 60 },
  freccia: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  contenuto: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 20, gap: 12 },
  bottone: { minHeight: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  scorri: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.grigio, alignItems: 'center', justifyContent: 'center' },
  contatore: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rigaTra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  campo: {
    minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: C.bordo, backgroundColor: C.card,
    paddingHorizontal: 16, paddingVertical: 12, fontFamily: F.normale, fontSize: 16, color: C.testo,
  },
  interruttore: { flexDirection: 'row', alignItems: 'center', minHeight: 67, paddingHorizontal: 15, paddingVertical: 12, gap: 12 },
  casella: {
    width: 27, height: 27, borderRadius: 4, borderWidth: 2, borderColor: C.testo2,
    alignItems: 'center', justifyContent: 'center', marginRight: 3,
  },
  pillola: { borderRadius: 12, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' },
  card: { backgroundColor: C.card, borderRadius: 20, borderWidth: 1, borderColor: C.bordo },
  divisore: { height: 1, backgroundColor: C.bordo },
  sezione: { letterSpacing: 0.9, marginTop: 8 },
});
