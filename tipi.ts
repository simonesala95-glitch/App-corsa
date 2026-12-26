// Forma dei dati salvati sul telefono. Le durate sono sempre in secondi.
export interface MessaggiVoce {
  attivi: boolean;
  inizio: string;
  forte: string;
  piano: string;
}

export interface AttivitaFissa {
  id: string;
  tipo: 'riscaldamento' | 'defaticamento';
  durata: number;
}
export interface FaseSingola {
  id: string;
  tipo: 'singola';
  nome: string;
  durata: number;
  messaggio?: string;
}
export interface Fartlek {
  id: string;
  tipo: 'ripetizioni';
  modo: 'fartlek';
  ripetizioni: number;
  forte: number;
  piano: number;
  voce: MessaggiVoce;
}
export interface Piramide {
  id: string;
  tipo: 'ripetizioni';
  modo: 'piramide';
  gradini: { forte: number; piano: number }[];
  discesa: boolean;
  voce: MessaggiVoce;
}
export type Attivita = AttivitaFissa | FaseSingola | Fartlek | Piramide;

export interface Allenamento {
  id: string;
  nome: string;
  cartella: string;
  creato: string;
  ultimoUso?: string;
  attivita: Attivita[];
}

export interface Svolto {
  id: string;
  allenamentoId: string;
  nome: string;
  attivita: Attivita[];
  data: string;
  durataPrevista: number;
  durataSvolta: number;
  /** Secondi svolti per ogni attività, nello stesso ordine di `attivita`. */
  svoltoPerAttivita: number[];
  ripetuteFatte: number;
  ripetuteTotali: number;
  fasiFatte: number;
  completato: boolean;
  /** Frase tipo "Fermato durante la 6ª ripetuta". */
  esito: string;
  note: string;
}

export interface Impostazioni {
  riscaldamento: number;
  defaticamento: number;
  suono: boolean;
  vibrazione: boolean;
  voce: boolean;
}

export interface Dati {
  versione: 1;
  allenamenti: Allenamento[];
  cartelle: string[];
  svolti: Svolto[];
  impostazioni: Impostazioni;
}

/** Un tratto con durata propria: è ciò che il timer esegue uno dopo l'altro. */
export interface Passo {
  attivita: number;
  tipo: Attivita['tipo'];
  /** Testo della pillola, es. "RIPETIZIONI · FORTE". */
  etichetta: string;
  /** Testo della card "POI", es. "40″ piano". */
  descrizione: string;
  durata: number;
  parte?: 'forte' | 'piano';
  ripetizione?: number;
  ripetizioni?: number;
  messaggio: string;
}
