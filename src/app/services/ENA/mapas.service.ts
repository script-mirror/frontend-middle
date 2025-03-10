import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Service } from '../service';

interface Agrupamento {
  valorAgrupamento: string;
  tipo: string;
}

export interface ValorMapa {
  valor: number;
  dataReferente: Date;
  valorAgrupamento: string;
}

export interface MapaContent {
  valoresMapa: ValorMapa[];
  agrupamento: string;
}

export interface SelectedMapResponse {
  color: string;
  measuringUnit: string;
  data: MapaContent[];
}

@Injectable({
  providedIn: 'root',
})
export class MapasService extends Service {
  private mapValuesSubject = new BehaviorSubject<any[]>([]);
  mapValues$ = this.mapValuesSubject.asObservable();
  
  private agrupamentosSubject = new BehaviorSubject<Agrupamento[]>([]);
  agrupamentos$ = this.agrupamentosSubject.asObservable();

  constructor(http: HttpClient) {
    super(http);
  }

  updateMapValues(values: any[]) {
    this.mapValuesSubject.next(values);
    
    console.log('Valores recebidos:', values);
    
    const agrupamentosUnicos = values.reduce((acc: Agrupamento[], mapa) => {
      console.log('Processando mapa:', mapa.mapName);
      
      mapa.data.forEach((dataItem: any) => {
        const tipo = dataItem.agrupamento; // Get the grouping type directly
        
        dataItem.valoresMapa.forEach((valorMapa: any) => {
          const valorAgrupamento = valorMapa.valorAgrupamento;
          
          if (valorAgrupamento && tipo) {
            const normalizedTipo = tipo.toLowerCase();
            
            if (!acc.some(a => 
              a.valorAgrupamento === valorAgrupamento && 
              a.tipo === normalizedTipo
            )) {
              acc.push({
                valorAgrupamento: valorAgrupamento,
                tipo: normalizedTipo
              });
            }
          }
        });
      });
      
      return acc;
    }, []);
    
    console.log('Agrupamentos únicos encontrados:', agrupamentosUnicos);
    this.agrupamentosSubject.next(agrupamentosUnicos);
  }

  findAllMetaDataByDataRodada(datasEscolhidas: string[]): Observable<any> {
    const params = datasEscolhidas
      .map((data) => `datas=${encodeURIComponent(data)}`)
      .join('&');
      
    return this.get(`model?${params}`).pipe(catchError(this.handleError));
  }

  getSelectedMapValues(id: string): Observable<SelectedMapResponse> {
    return this.get(`map/${id}`) as Observable<SelectedMapResponse>;
  }

  getAllMapValuesByDates(dates: string[], selectedMapIds?: string[]): Observable<any[]> {
    let params = new HttpParams();
    
    // Sempre adiciona as datas como parâmetro obrigatório
    dates.forEach(date => {
      params = params.append('datas', date);
    });
  
    // Se há IDs selecionados, adiciona como parâmetro opcional
    if (selectedMapIds && selectedMapIds.length > 0) {
      selectedMapIds.forEach(id => {
        params = params.append('mapIds', id);
      });
    }
  
    return this.get('map/all_values', { params }) as Observable<any[]>;
  }

  private handleError(error: any): Observable<never> {
    console.error('Erro ocorrido:', error);
    return throwError('Algo não saiu como o esperado.');
  }
}