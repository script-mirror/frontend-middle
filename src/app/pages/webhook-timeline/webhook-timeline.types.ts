export interface TimelineEvent {
  id: string;
  nome: string;
  processo: string;
  dataProduto: string;
  macroProcesso: string;
  periodicidade: string;
  periodicidadeFinal: string;
  url: string;
  downloadStatus: 'SUCCESS' | 'FAILED' | 'PENDING' | 'PROCESSED';
  s3Key?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimelineGroup {
  nome: string;
  events: TimelineEvent[];
}

export interface TimelineResponse {
  groups: TimelineGroup[];
}

export interface TimelineFilter {
  startDate?: string;
  endDate?: string;
  status?: 'SUCCESS' | 'FAILED' | 'PENDING';
  nome?: string;
  processo?: string;
  macroProcesso?: string;
}
