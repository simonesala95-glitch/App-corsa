import { BarlowCondensed_700Bold_Italic } from '@expo-google-fonts/barlow-condensed/700Bold_Italic';
import { BarlowCondensed_800ExtraBold_Italic } from '@expo-google-fonts/barlow-condensed/800ExtraBold_Italic';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_400Regular_Italic } from '@expo-google-fonts/inter/400Regular_Italic';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { FinestraConferma } from '../componenti/finestre';
import { caricaDati } from '../lib/archivio';
import { C } from '../tema';

void SplashScreen.preventAutoHideAsync();

export default function Struttura() {
  const [caratteri, erroreCaratteri] = useFonts({
    BarlowCondensed_700Bold_Italic, BarlowCondensed_800ExtraBold_Italic,
    Inter_400Regular, Inter_400Regular_Italic, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
  });
  const [dati, setDati] = useState(false);
  const pronto = dati && (caratteri || !!erroreCaratteri);

  useEffect(() => { void caricaDati().finally(() => setDati(true)); }, []);
  useEffect(() => { if (pronto) void SplashScreen.hideAsync(); }, [pronto]);

  if (!pronto) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.sfondo }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.sfondo }, gestureEnabled: false }} />
      <FinestraConferma />
    </GestureHandlerRootView>
  );
}
