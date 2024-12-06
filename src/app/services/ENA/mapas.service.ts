import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AgrupamentoService {
  constructor(private http: HttpClient) {}

  getAgrupamentos(tipo: string): Observable<any> {
    return this.http.get(`/api/agrupamentos/${tipo}`);
  }
}