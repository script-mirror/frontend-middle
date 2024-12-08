import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MapasService {
  constructor(private http: HttpClient) {}

  getAgrupamentoBacias(): Observable<any> {
    return this.http.get('/api/agrupamentoBacias');
  }

  getAgrupamentoSubmercados(): Observable<any> {
    return this.http.get('/api/agrupamentoSubmercados');
  }

  getAgrupamentosREE(): Observable<any> {
    return this.http.get('/api/agrupamentosREE');
  }
}