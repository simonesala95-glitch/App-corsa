import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { creaCartella, useDati } from '../lib/archivio';
import { C } from '../tema';
import { Bottone, Campo, T } from './base';
import { Icona } from './icone';

/** Cartelle a pillola con "+ Nuova cartella". */
export function SceltaCartella({ scelta, onScegli }: { scelta: string; onScegli: (c: string) => void }) {
  const { cartelle } = useDati();
  const [nuova, setNuova] = useState<string | null>(null);
  const crea = () => {
    if (!nuova?.trim()) return;
    onScegli(creaCartella(nuova));
    setNuova(null);
  };
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {cartelle.map((c) => {
          const attiva = c === scelta;
          return (
            <Pressable
              key={c} accessibilityRole="radio" accessibilityState={{ checked: attiva }} aria-checked={attiva}
              onPress={() => onScegli(c)} style={[s.pillola, attiva && { backgroundColor: C.testo, borderColor: C.testo }]}
            >
              {attiva ? <Icona nome="spunta" colore={C.suScuro} misura={15} spessore={3} /> : null}
              <T f="semi" s={14.5} c={attiva ? C.suScuro : C.testo} numberOfLines={1} style={{ flexShrink: 1 }}>{c}</T>
            </Pressable>
          );
        })}
        <Pressable accessibilityRole="button" onPress={() => setNuova('')} style={[s.pillola, { borderStyle: 'dashed', borderColor: '#BFC2BB' }]}>
          <T f="semi" s={14.5}>+ Nuova cartella</T>
        </Pressable>
      </View>
      {nuova !== null ? (
        <View style={{ gap: 10 }}>
          <Campo etichetta="Nome della cartella" value={nuova} onChangeText={setNuova} autoFocus maxLength={30} onSubmitEditing={crea} returnKeyType="done" />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Bottone testo="Annulla" tipo="grigio" onPress={() => setNuova(null)} style={{ flex: 1, minHeight: 46 }} />
            <Bottone testo="Crea cartella" onPress={crea} disabilitato={!nuova.trim()} style={{ flex: 1, minHeight: 46 }} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  pillola: {
    flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 44, maxWidth: '100%', borderRadius: 22, borderWidth: 1,
    borderColor: C.bordo, backgroundColor: C.card, paddingHorizontal: 16,
  },
});
