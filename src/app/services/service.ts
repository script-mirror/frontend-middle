import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';


@Injectable({
  providedIn: 'root',
})
export class Service {
  readonly apiUrl = `${environment.apiUrl}`;

  constructor(
    private readonly http: HttpClient,
  ) {}

  getApiUrl(): string {
    return this.apiUrl;
  }

  get<T>(path: string): Observable<T> {
      return this.http.get<T>(`${this.apiUrl}/${path}`);
  }

  post(url: string, body: object): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/${url}`, body, {
      headers: {
        // 'Content-Type': 'application/json',
      },
    });
  }

  put(url: string, body: object): Observable<unknown> {
    return this.http.put(`${this.apiUrl}/${url}`, body, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  patch(url: string, body: object): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/${url}`, body, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  
}
