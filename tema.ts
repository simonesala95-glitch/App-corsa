// Colori e caratteri dell'app. Il tema scuro (futuro) si aggiungerà qui.
export const C = {
  sfondo: '#F4F5F2',
  card: '#FFFFFF',
  bordo: '#E1E3DE',
  grigio: '#ECEEEA',
  grigioScuro: '#DCDED9',
  testo: '#15171A',
  testo2: '#545961',
  suScuro: '#FFFFFF',
  azione: '#C94A14',
  stop: '#B3261E',
  velo: 'rgba(21,23,26,0.6)',
  blu: { pieno: '#4A7FE0', scuro: '#2F62C6', riga: '#DCE7FA', testo: '#173A7A', sbiadito: '#D3DFF6' },
  arancio: { pieno: '#E8692A', scuro: '#C94A14', riga: '#FBE3D3', testo: '#6E2C07', sbiadito: '#F8D8C6' },
  verde: { pieno: '#1A9A78', scuro: '#11785C', riga: '#D5EFE5', testo: '#08493A', sbiadito: '#C8E8DB' },
} as const;

export const F = {
  titolo: 'BarlowCondensed_800ExtraBold_Italic',
  numero: 'BarlowCondensed_700Bold_Italic',
  normale: 'Inter_400Regular',
  corsivo: 'Inter_400Regular_Italic',
  medio: 'Inter_500Medium',
  semi: 'Inter_600SemiBold',
  grassetto: 'Inter_700Bold',
} as const;

export const coloreTipo = (tipo: string) =>
  tipo === 'singola' ? C.arancio : tipo === 'ripetizioni' ? C.verde : C.blu;
