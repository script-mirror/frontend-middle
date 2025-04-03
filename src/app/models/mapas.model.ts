export interface DadoProcessado {
  data: string;
  valor: number;
  agrupamento?: string;
  valorAgrupamento?: string;
}

export interface dadosGrafico {
  nome: string;
  dados: DadoProcessado[];
  graphColor: string;
  measuringUnit: string;
  mapType: string;
  data?: any[];
  metadados?: any;
}
