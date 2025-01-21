import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Service } from '../service';

@Injectable({
  providedIn: 'root',
})
export class MapasService extends Service {
  private mapValuesSubject = new BehaviorSubject<any[]>([]);
  mapValues$ = this.mapValuesSubject.asObservable();

  constructor(http: HttpClient) {
    super(http);
  }

  updateMapValues(values: any[]) {
    this.mapValuesSubject.next(values);
  }

  getAgrupamentoBacias(): Observable<any> {
    return this.get(`agrupamentosBacias`);
  }

  getAgrupamentoSubmercados(): Observable<any> {
    return this.get(`agrupamentosSubmercados`);
  }

  getAgrupamentosREE(): Observable<any> {
    return this.get(`agrupamentosREE`);
  }

  findModelsByDataRodada(datasEscolhidas: string[]): Observable<any> {
    const params = datasEscolhidas
      .map((data) => `datas=${encodeURIComponent(data)}`)
      .join('&');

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
