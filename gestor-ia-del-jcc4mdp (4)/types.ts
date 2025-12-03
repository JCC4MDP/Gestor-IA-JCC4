export type ProcessStatus = 'idle' | 'uploading' | 'processing' | 'completed' | 'error';

export type CaseStatus = 'archive' | 'pending';

export interface SentenciaMetadata {
  partes: string;
  objeto: string;
  expediente: string;
  juez: string;
  fecha: string; // ISO format or YYYY-MM-DD
  tipoProceso: string;
  fuero: string;
  departamentoJudicial: string;
}

export enum CategoriaJuridica {
  PROPIEDAD_HORIZONTAL = 'Propiedad Horizontal',
  DANOS_PERJUICIOS = 'Daños y Perjuicios',
  DEFENSA_CONSUMIDOR = 'Defensa del Consumidor',
  RESPONSABILIDAD_CIVIL = 'Responsabilidad Civil',
  USUCAPION = 'Usucapión',
  COBRO_PESOS = 'Cobro de Pesos',
  CONTRATOS = 'Contratos',
  MEDIDAS_CAUTELARES = 'Medidas Cautelares',
  INTERDICTOS = 'Interdictos',
  EJECUCIONES_PAGARES = 'Ejecuciones y Pagarés',
  FAMILIA = 'Familia',
  OTRO = 'Otro'
}

export interface Sentencia {
  id: string;
  fileName: string;
  uploadDate: number; // timestamp
  pdfUrl: string; // Blob URL
  fullText: string;
  metadata: SentenciaMetadata;
  categoria: CategoriaJuridica;
  resumenTecnico: string;
  frasesClave: string[];
  status: CaseStatus;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface AppNotification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'error';
    timestamp: number;
    read: boolean;
}

export interface AppSettings {
    courtName: string;
    judgeName: string;
    accentColor: string;
}

// Drafting Assistant Types
export interface DraftStep {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'drafting' | 'review' | 'approved';
    content: string; // The draft text
    criteria?: string; // Why AI wrote this
    checks?: string[]; // Validation points
}

export interface DraftingSession {
    caseId: string;
    steps: DraftStep[];
    currentStepIndex: number;
}