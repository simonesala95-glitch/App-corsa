// Tabella TEMPO | ATTIVITÀ. Le righe centrali si riordinano con una pressione lunga.
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { durataAttivita, eFissa, nomeAttivita, sposta } from '../lib/allenamenti';
import { mmss } from '../lib/formato';
import type { Attivita } from '../lib/tipi';
import { C, coloreTipo } from '../tema';
import { Pillola, stili, T } from './base';
import { Icona } from './icone';

const SPAZIO = 6;
interface Trascinata { da: number; a: number; dy: number }

export function ElencoAttivita({ attivita, onTocca, onRiordina }: {
  attivita: Attivita[]; onTocca: (a: Attivita) => void; onRiordina: (lista: Attivita[]) => void;
}) {
  const misure = useRef<Record<string, { y: number; h: number }>>({});
  const [presa, setPresa] = useState<Trascinata | null>(null);

  // La prima e l'ultima riga (riscaldamento e defaticamento) restano sempre al loro posto.
  const destinazione = (da: number, dy: number) => {
    const io = misure.current[attivita[da].id];
    if (!io) return da;
    let a = da;
    for (let i = 1; i < attivita.length - 1; i++) {
      const m = misure.current[attivita[i].id];
      if (!m) continue;
      const centro = m.y + m.h / 2;
      if (i > da && io.y + io.h + dy > centro) a = i;
      if (i < da && io.y + dy < centro) { a = i; break; }
    }
    return a;
  };

  const scarto = (i: number) => {
    if (!presa) return 0;
    if (i === presa.da) return presa.dy;
    const passo = (misure.current[attivita[presa.da].id]?.h ?? 0) + SPAZIO;
    if (i > presa.da && i <= presa.a) return -passo;
    if (i < presa.da && i >= presa.a) return passo;
    return 0;
  };

  return (
    <View style={[stili.card, { overflow: 'hidden' }]}>
      <View style={s.intestazione}>
        <T f="semi" s={12.5} c={C.testo2} style={{ width: 103, letterSpacing: 0.8 }}>TEMPO</T>
        <T f="semi" s={12.5} c={C.testo2} style={{ letterSpacing: 0.8 }}>ATTIVITÀ</T>
      </View>
      <View style={{ padding: SPAZIO, gap: SPAZIO }}>
        {attivita.map((a, i) => (
          <Riga
            key={a.id} attivita={a} scarto={scarto(i)} presa={presa?.da === i}
            onMisura={(y, h) => { misure.current[a.id] = { y, h }; }}
            onTocca={() => onTocca(a)}
            onPrendi={() => setPresa({ da: i, a: i, dy: 0 })}
            onMuovi={(dy) => setPresa({ da: i, a: destinazione(i, dy), dy })}
            onLascia={(dy) => {
              const a2 = destinazione(i, dy);
              setPresa(null);
              if (a2 !== i) onRiordina(sposta(attivita, i, a2));
            }}
            onAnnulla={() => setPresa(null)}
          />
        ))}
      </View>
    </View>
  );
}

function Riga({ attivita: a, scarto, presa, onMisura, onTocca, onPrendi, onMuovi, onLascia, onAnnulla }: {
  attivita: Attivita; scarto: number; presa: boolean; onMisura: (y: number, h: number) => void; onTocca: () => void;
  onPrendi: () => void; onMuovi: (dy: number) => void; onLascia: (dy: number) => void; onAnnulla: () => void;
}) {
  const fissa = eFissa(a);
  const colore = coloreTipo(a.tipo);
  const finito = useRef(0);
  const gesto = usePanGesture({
    enabled: !fissa,
    activateAfterLongPress: 300,
    runOnJS: true,
    onActivate: onPrendi,
    onUpdate: (e) => onMuovi(e.translationY),
    onDeactivate: (e) => { finito.current = Date.now(); onLascia(e.translationY); },
    onFinalize: onAnnulla,
  });
  const dettaglio = a.tipo === 'ripetizioni' && a.modo === 'fartlek' ? `${a.ripetizioni} × ${mmss(a.forte + a.piano)}` : null;
  const voce = a.tipo === 'ripetizioni' ? a.voce.attivi : a.tipo === 'singola' && !!a.messaggio;

  return (
    <GestureDetector gesture={gesto}>
      <View
        collapsable={false}
        onLayout={(e) => onMisura(e.nativeEvent.layout.y, e.nativeEvent.layout.height)}
        style={[{ transform: [{ translateY: scarto }] }, presa && s.presa]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityHint={fissa ? 'Tocca per cambiare la durata' : 'Tocca per modificare, tieni premuto per spostare'}
          onPress={() => { if (Date.now() - finito.current > 300) onTocca(); }}
          style={[s.riga, { backgroundColor: colore.riga }]}
        >
          <View style={{ width: 90 }}>
            <T f="numero" s={30} c={colore.testo}>{mmss(durataAttivita(a))}</T>
            {dettaglio ? <T s={12.5} c={colore.testo}>{dettaglio}</T> : null}
          </View>
          <View style={{ flex: 1, gap: 5 }}>
            <T f="medio" s={16.5} c={colore.testo}>{nomeAttivita(a)}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Pillola
                testo={fissa ? 'Fisso · tocca per la durata' : a.tipo === 'singola' ? 'Fase singola' : 'Ripetizioni'}
                sfondo={C.card} colore={colore.testo}
              />
              {voce ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Icona nome="voce" colore={colore.testo} misura={16} />
                  <T f="corsivo" s={12.5} c={colore.testo}>voce personalizzata</T>
                </View>
              ) : null}
            </View>
          </View>
        </Pressable>
      </View>
    </GestureDetector>
  );
}

const s = StyleSheet.create({
  intestazione: { flexDirection: 'row', backgroundColor: C.grigio, paddingHorizontal: 17, paddingVertical: 10 },
  riga: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, minHeight: 64, paddingHorizontal: 13, paddingVertical: 9 },
  presa: { zIndex: 10, elevation: 8, borderRadius: 14, opacity: 0.95 },
});
