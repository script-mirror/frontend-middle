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

  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  get(url: string, params?: any, options?: any): Observable<unknown> {
    return this.http.get(`${this.apiUrl}/${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
      },
      params,
    });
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
