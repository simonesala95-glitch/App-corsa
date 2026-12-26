import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { C } from '../tema';

const TRATTI = {
  indietro: 'M15 5l-7 7 7 7',
  avanti: 'M9 5l7 7-7 7',
  piu: 'M12 5v14M5 12h14',
  elenco: 'M5 7h14M5 12h14M5 17h9',
  matita: 'M5 19v-3.5L15.5 5l3.5 3.5L8.5 19H5z',
  spunta: 'M5 12.5l4.5 4.5L19 7',
  calendario: 'M5 6.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1zM4 11h16M8.5 3.5v4M15.5 3.5v4',
  voce: 'M4 9.5v5h3.5L12 18V6L7.5 9.5H4zM15.5 9.5a3.5 3.5 0 0 1 0 5',
  ingranaggio:
    'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.8 1.17V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 7.27 19.73l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3.09 14H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.27 7.27l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 10 3.09V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 2.73 1.18l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 20.91 10H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
} as const;

export type NomeIcona = keyof typeof TRATTI | 'play' | 'pausa' | 'stop' | 'salta';

export function Icona({ nome, colore = C.testo, misura = 24, spessore = 2.2 }: {
  nome: NomeIcona; colore?: string; misura?: number; spessore?: number;
}) {
  return (
    <Svg width={misura} height={misura} viewBox="0 0 24 24">
      {nome === 'play' ? <Path d="M7 4.5v15l13-7.5z" fill={colore} />
        : nome === 'pausa' ? <><Rect x={5.5} y={4} width={4.5} height={16} rx={1} fill={colore} /><Rect x={14} y={4} width={4.5} height={16} rx={1} fill={colore} /></>
        : nome === 'stop' ? <Rect x={5} y={5} width={14} height={14} rx={2.5} fill={colore} />
        : nome === 'salta' ? <><Path d="M4 4.5v15l11.5-7.5z" fill={colore} /><Rect x={16.5} y={4.5} width={3.2} height={15} rx={0.6} fill={colore} /></>
        : <Path d={TRATTI[nome]} fill="none" stroke={colore} strokeWidth={spessore} strokeLinecap="round" strokeLinejoin="round" />}
      {nome === 'ingranaggio' ? <Circle cx={12} cy={12} r={3} fill="none" stroke={colore} strokeWidth={spessore} /> : null}
    </Svg>
  );
}

/** Striscia decorativa inclinata della Home. */
export function Striscia() {
  const pezzi: [number, number, string][] = [
    [0, 108, C.blu.pieno], [109, 134, C.arancio.pieno], [135, 159, C.verde.pieno], [161, 185, C.verde.pieno],
    [186, 211, C.verde.pieno], [212, 237, C.arancio.pieno], [238, 346, C.blu.pieno],
  ];
  return (
    <Svg width="100%" height={9} viewBox="0 0 346 8" preserveAspectRatio="none">
      {pezzi.map(([a, b, c]) => <Path key={a} d={`M${a + 4} 0H${b}L${b - 4} 8H${a}z`} fill={c} />)}
    </Svg>
  );
}
