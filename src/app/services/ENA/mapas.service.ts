import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Service } from '../service';

@Injectable({
  providedIn: 'root'
})
export class MapasService extends Service {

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
      .map(data => `datas=${encodeURIComponent(data)}`)
      .join('&'); 
      
    return this.get(`model?${params}`).pipe(
      catchError(this.handleError)
    );
  }

  getSelectedMapValues(id: string){
    return this.get(`map/${id}`);
  }

  private handleError(error: any): Observable<never> {
    console.error('Erro ocorrido:', error);
    return throwError('Algo não saiu como o esperado.');
  }
}