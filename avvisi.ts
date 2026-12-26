// Bip, vibrazione e voce a ogni cambio di fase, secondo le Impostazioni.
import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Vibration } from 'react-native';
import { leggiDati } from './archivio';

let bip: AudioPlayer | null = null;
let attesa: ReturnType<typeof setTimeout> | undefined;

/** Carica il bip in anticipo, così il primo avviso non arriva in ritardo. */
export function preparaAvvisi() {
  if (bip) return;
  // mixWithOthers: la musica che stai ascoltando non si interrompe.
  void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
  bip = createAudioPlayer(require('../../assets/bip.wav'));
}

export function avvisaCambio(messaggio: string) {
  const { suono, vibrazione, voce } = leggiDati().impostazioni;
  zittisci();
  if (vibrazione) Vibration.vibrate([0, 350, 150, 350]);
  if (suono) suona();
  // La voce parte subito dopo il bip, per non coprirsi a vicenda.
  if (voce) attesa = setTimeout(() => Speech.speak(messaggio, { language: 'it-IT' }), suono ? 650 : 0);
}

function suona() {
  try {
    preparaAvvisi();
    void Promise.resolve(bip?.seekTo(0)).catch(() => {}).then(() => bip?.play());
  } catch {
    // Un problema audio non deve mai fermare il timer.
  }
}

export function zittisci() {
  clearTimeout(attesa);
  void Speech.stop();
}
