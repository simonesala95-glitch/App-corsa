import { router } from 'expo-router';
import { View } from 'react-native';
import { Contatore, Interruttore, Schermata, stili, T } from '../componenti/base';
import { cambiaImpostazioni, leggiDati, useDati } from '../lib/archivio';
import { mmss } from '../lib/formato';
import { C } from '../tema';

const TEMPI = [['riscaldamento', 'Riscaldamento'], ['defaticamento', 'Defaticamento']] as const;
const AVVISI = [
  ['suono', 'Suono', 'Un bip a ogni cambio'],
  ['vibrazione', 'Vibrazione', 'Utile con il telefono in tasca'],
  ['voce', 'Voce', 'Legge i messaggi delle attività'],
] as const;

export default function Impostazioni() {
  const { impostazioni } = useDati();
  const passo = (chiave: 'riscaldamento' | 'defaticamento', delta: number) =>
    cambiaImpostazioni({ [chiave]: Math.min(3600, Math.max(0, leggiDati().impostazioni[chiave] + delta)) });

  return (
    <Schermata titolo="IMPOSTAZIONI" indietro={() => router.dismissTo('/')}>
      <T f="semi" s={13} c={C.testo2} style={stili.sezione}>TEMPI PREDEFINITI</T>
      <View style={stili.card}>
        {TEMPI.map(([chiave, nome], i) => (
          <View key={chiave}>
            {i > 0 ? <View style={stili.divisore} /> : null}
            <View style={[stili.rigaTra, { paddingHorizontal: 14, paddingVertical: 10 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <View style={{ width: 13, height: 13, borderRadius: 4, backgroundColor: C.blu.pieno }} />
                <T f="medio" s={16.5}>{nome}</T>
              </View>
              <Contatore nome={nome} valore={mmss(impostazioni[chiave])} meno={() => passo(chiave, -30)} piu={() => passo(chiave, 30)} />
            </View>
          </View>
        ))}
      </View>

      <T f="semi" s={13} c={C.testo2} style={stili.sezione}>AVVISO AL CAMBIO ATTIVITÀ</T>
      <View style={stili.card}>
        {AVVISI.map(([chiave, nome, sotto], i) => (
          <View key={chiave}>
            {i > 0 ? <View style={stili.divisore} /> : null}
            <Interruttore titolo={nome} sotto={sotto} attivo={impostazioni[chiave]} onCambia={(v) => cambiaImpostazioni({ [chiave]: v })} />
          </View>
        ))}
      </View>

      <View style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: '#BFC2BB', borderRadius: 18, padding: 16, alignItems: 'center' }}>
        <T c={C.testo2}>Altre opzioni in arrivo</T>
      </View>
    </Schermata>
  );
}
