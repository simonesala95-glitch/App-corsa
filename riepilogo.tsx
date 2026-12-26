import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { Barra, Bottone, Campo, Pillola, Schermata, stili, T } from '../componenti/base';
import { chiedi, useTastoIndietro } from '../componenti/finestre';
import { eliminaSvolto, leggiDati, salvaSvolto } from '../lib/archivio';
import { dimenticaDaSalvare, leggiDaSalvare } from '../lib/corsa';
import { dataCompleta, mmss } from '../lib/formato';
import { C } from '../tema';

/** Senza `id` mostra la corsa appena finita; con `id` una già in archivio. */
export default function Riepilogo() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [svolto] = useState(() => (id ? leggiDati().svolti.find((x) => x.id === id) : leggiDaSalvare()) ?? null);
  const [note, setNote] = useState(svolto?.note ?? '');

  useEffect(() => { if (!svolto) router.dismissTo('/'); }, [svolto]);

  const scarta = useCallback(async () => {
    if (await chiedi({
      titolo: 'Scartare la corsa?', testo: 'Il riepilogo e le note non verranno salvati.', ok: 'Scarta', pericolo: true,
    })) { dimenticaDaSalvare(); router.dismissTo('/'); }
  }, []);

  const indietro = useCallback(async () => {
    if (!id) { await scarta(); return; }
    if (note === svolto?.note || await chiedi({
      titolo: 'Uscire senza salvare?', testo: 'Le modifiche alle note andranno perse.', ok: 'Esci', annulla: 'Resta', pericolo: true,
    })) router.dismissTo('/archivio');
  }, [id, note, scarta, svolto]);
  useTastoIndietro(indietro);

  if (!svolto) return null;

  const salva = () => {
    salvaSvolto({ ...svolto, note: note.trim() });
    dimenticaDaSalvare();
    if (id) router.dismissTo('/archivio');
    else router.replace('/archivio');
  };
  const elimina = async () => {
    if (await chiedi({
      titolo: 'Eliminare la corsa?', testo: 'Verrà tolta dall\'archivio e non si potrà recuperare.', ok: 'Elimina', pericolo: true,
    })) { eliminaSvolto(svolto.id); router.dismissTo('/archivio'); }
  };

  const percento = svolto.durataPrevista ? Math.min(100, Math.floor((svolto.durataSvolta / svolto.durataPrevista) * 100)) : 0;
  const colore = svolto.completato ? C.verde : C.arancio;
  const riquadri: [string, string, string][] = [
    ['Durata', mmss(svolto.durataSvolta), `su ${mmss(svolto.durataPrevista)}`],
    svolto.ripetuteTotali
      ? ['Ripetute', `${svolto.ripetuteFatte} / ${svolto.ripetuteTotali}`, 'completate']
      : ['Fasi', `${svolto.fasiFatte} / ${svolto.attivita.length}`, 'completate'],
    ['Svolto', `${percento}%`, 'del piano'],
  ];

  return (
    <Schermata
      titolo="RIEPILOGO" indietro={indietro}
      fondo={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {id
            ? <Bottone testo="Elimina" tipo="pericolo" onPress={elimina} style={{ flex: 1 }} />
            : <Bottone testo="Scarta" tipo="grigio" onPress={scarta} style={{ flex: 1 }} />}
          <Bottone testo={id ? 'Salva le note' : 'Salva nei miei allenamenti'} onPress={salva} style={{ flex: 2.4, paddingHorizontal: 8 }} />
        </View>
      }
    >
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <T f="grassetto" s={20}>{svolto.nome}</T>
          <Pillola testo={svolto.completato ? 'Completato' : 'Interrotto'} sfondo={colore.riga} colore={colore.testo} />
        </View>
        <T s={14.5} c={C.testo2}>{dataCompleta(svolto.data)}</T>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {riquadri.map(([nome, valore, sotto]) => (
          <View key={nome} style={[stili.card, { flex: 1, padding: 12, borderRadius: 18, gap: 2 }]}>
            <T s={13} c={C.testo2}>{nome}</T>
            <T f="titolo" s={33} numberOfLines={1} adjustsFontSizeToFit>{valore}</T>
            <T s={13} c={C.testo2}>{sotto}</T>
          </View>
        ))}
      </View>

      <View style={{ gap: 7, marginTop: 4 }}>
        <Barra attivita={svolto.attivita} svolto={svolto.svoltoPerAttivita} spento="grigio" />
        <T s={13.5} c={C.testo2}>{svolto.esito}</T>
      </View>

      <Campo
        etichetta="Note e sensazioni" value={note} onChangeText={setNote} multiline textAlignVertical="top"
        placeholder="Com'è andata?" maxLength={2000} style={{ minHeight: 151, borderRadius: 18, lineHeight: 22 }}
      />
    </Schermata>
  );
}
