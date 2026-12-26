import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Barra, Bottone, Schermata, stili, T } from '../componenti/base';
import { SceltaCartella } from '../componenti/Cartelle';
import { chiedi, Foglio, useTastoIndietro } from '../componenti/finestre';
import { durataTotale, sottotitolo } from '../lib/allenamenti';
import { duplicaAllenamento, eliminaAllenamento, salvaAllenamento, useDati } from '../lib/archivio';
import { mmss } from '../lib/formato';
import type { Allenamento } from '../lib/tipi';
import { C } from '../tema';

const LEGENDA = [['Riscald./Defatic.', C.blu.pieno], ['Fase singola', C.arancio.pieno], ['Ripetizioni', C.verde.pieno]] as const;

export default function Salvati() {
  const { allenamenti, cartelle } = useDati();
  const [menu, setMenu] = useState<Allenamento | null>(null);
  const [spostamento, setSpostamento] = useState<Allenamento | null>(null);
  const indietro = useCallback(() => router.dismissTo('/'), []);
  useTastoIndietro(indietro);

  const elimina = async (a: Allenamento) => {
    setMenu(null);
    if (await chiedi({
      titolo: 'Eliminare l\'allenamento?', testo: `“${a.nome}” verrà eliminato. Le corse già svolte restano nell'archivio.`, ok: 'Elimina', pericolo: true,
    })) eliminaAllenamento(a.id);
  };

  return (
    <View style={{ flex: 1 }}>
      <Schermata
        titolo="ALLENAMENTI SALVATI" indietro={indietro}
        fondo={
          <View style={{ gap: 10 }}>
            {allenamenti.length ? <T s={13} c={C.testo2} style={{ textAlign: 'center' }}>Tieni premuto un allenamento per modificarlo</T> : null}
            <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 14 }}>
              {LEGENDA.map(([nome, colore]) => (
                <View key={nome} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 11, height: 11, borderRadius: 3, backgroundColor: colore }} />
                  <T s={12.5} c={C.testo2}>{nome}</T>
                </View>
              ))}
            </View>
          </View>
        }
      >
        {allenamenti.length === 0 ? (
          <View style={{ paddingVertical: 60, gap: 18 }}>
            <T s={16} c={C.testo2} style={{ textAlign: 'center' }}>Non hai ancora salvato nessun allenamento.</T>
            <Bottone testo="Crea il tuo allenamento" onPress={() => router.push('/crea')} />
          </View>
        ) : null}
        {cartelle.map((cartella) => {
          const suoi = allenamenti.filter((a) => a.cartella === cartella);
          if (!suoi.length) return null;
          return (
            <View key={cartella} style={{ gap: 12 }}>
              <T accessibilityRole="header" f="semi" s={13} c={C.testo2} style={{ letterSpacing: 0.9 }}>{cartella.toUpperCase()}</T>
              {suoi.map((a) => (
                <Pressable
                  key={a.id} accessibilityRole="button" accessibilityHint="Tieni premuto per modificare, duplicare, spostare o eliminare"
                  onPress={() => router.push({ pathname: '/allenamento', params: { id: a.id } })} onLongPress={() => setMenu(a)}
                  style={({ pressed }) => [stili.card, { padding: 18, gap: 12 }, pressed && { backgroundColor: C.grigio }]}
                >
                  <View style={[stili.rigaTra, { gap: 10 }]}>
                    <T f="semi" s={18} numberOfLines={2} style={{ flex: 1 }}>{a.nome}</T>
                    <T f="numero" s={28}>{mmss(durataTotale(a.attivita))}</T>
                  </View>
                  <Barra attivita={a.attivita} />
                  <T s={13.5} c={C.testo2}>{sottotitolo(a.attivita)}</T>
                </Pressable>
              ))}
            </View>
          );
        })}
      </Schermata>

      {menu ? (
        <Foglio titolo={menu.nome} chiudi={() => setMenu(null)}>
          <View style={{ gap: 10 }}>
            <Bottone testo="Modifica" tipo="grigio" onPress={() => { setMenu(null); router.push({ pathname: '/crea', params: { id: menu.id } }); }} />
            <Bottone testo="Duplica" tipo="grigio" onPress={() => { duplicaAllenamento(menu); setMenu(null); }} />
            <Bottone testo="Sposta in cartella" tipo="grigio" onPress={() => { setSpostamento(menu); setMenu(null); }} />
            <Bottone testo="Elimina" tipo="pericolo" onPress={() => { void elimina(menu); }} />
          </View>
        </Foglio>
      ) : null}

      {spostamento ? (
        <Foglio titolo="SPOSTA IN CARTELLA" chiudi={() => setSpostamento(null)}>
          <SceltaCartella scelta={spostamento.cartella} onScegli={(cartella) => setSpostamento({ ...spostamento, cartella })} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Bottone testo="Annulla" tipo="grigio" onPress={() => setSpostamento(null)} style={{ flex: 1 }} />
            <Bottone testo="Sposta" onPress={() => { salvaAllenamento(spostamento); setSpostamento(null); }} style={{ flex: 1 }} />
          </View>
        </Foglio>
      ) : null}
    </View>
  );
}
