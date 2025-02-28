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
      
      mapa.data.forEach((item: any) => {
        console.log('Agrupamento do item:', item.agrupamento);
        
        if (item.agrupamento && 
            !acc.some(a => 
              a.valorAgrupamento === item.agrupamento.valorAgrupamento && 
              a.tipo === item.agrupamento.tipo.toLowerCase() // Normalizar o tipo para lowercase
            )) {
          acc.push({
            valorAgrupamento: item.agrupamento.valorAgrupamento,
            tipo: item.agrupamento.tipo.toLowerCase() // Normalizar o tipo para lowercase
          });
        }
      });
      return acc;
    }, []);
    
    console.log('Agrupamentos únicos encontrados:', agrupamentosUnicos);
    this.agrupamentosSubject.next(agrupamentosUnicos);
  }

  findModelsByDataRodada(datasEscolhidas: string[]): Observable<any> {
    const params = datasEscolhidas
      .map((data) => `datas=${encodeURIComponent(data)}`)
      .join('&');
    console.log('Parâmetros:', params);
    return this.get(`model?${params}`).pipe(catchError(this.handleError));
  }

  getSelectedMapValues(id: string): Observable<Record<string, any>> {
    return this.get(`map/${id}`) as Observable<Record<string, any>>;
  }

  private handleError(error: any): Observable<never> {
    console.error('Erro ocorrido:', error);
    return throwError('Algo não saiu como o esperado.');
  }
}