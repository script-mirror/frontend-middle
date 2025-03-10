import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface WebhookSintegre {
  id: string; // Required for actions
  nome?: string; // Optional backend field
  processo?: string; // Optional backend field
  dataProduto?: string; // Optional backend field
  macroProcesso?: string; // Optional backend field
  periodicidade?: string; // Optional backend field
  periodicidadeFinal?: string; // Optional backend field
  url?: string; // Optional backend field
  s3Key?: string; // Optional backend field
  errorMessage?: string; // Optional backend field
  updatedAt?: string; // Optional backend field
  // Required display fields
  createdAt: string; // Created At column
  filename: string; // Filename column
  filesize: number; // Size column
  contentType: string; // Type column
  description: string; // Description column
  downloadStatus: 'PENDING' | 'SUCCESS' | 'FAILED'; // Status column
}

export interface WebhookMetrics {
  total: {
    _id: null;
    total: number;
    success: number;
    failed: number;
    pending: number;
  };
  daily: Array<{
    _id: string;
    count: number;
    success: number;
    failed: number;
  }>;
}

export interface FilterOptions {
  nomes: string[];
  processos: string[];
  macroProcessos: string[];
  periodicidades: string[];
  periodicidadesFinais: string[];
}

export interface TimelineResponse {
  groups: Array<{
    nome: string;
    events: Array<{
      id: string;
      nome: string;
      processo: string;
      dataProduto: string;
      macroProcesso: string;
      periodicidade: string;
      periodicidadeFinal: string;
      url: string;
      downloadStatus: 'SUCCESS' | 'FAILED' | 'PENDING';
      s3Key?: string;
      errorMessage?: string;
      createdAt: string;
      updatedAt: string;
    }>;
  }>;
}

@Injectable({
  providedIn: 'root',
})
export class WebhookSintegreService {
  private readonly apiUrl = `${environment.apiWebhookSintegre}/webhooks`;
  private filterOptions: FilterOptions | null = null;

  constructor(private http: HttpClient) {}

  getWebhooks(
    startDate?: string,
    endDate?: string,
    status?: 'PENDING' | 'SUCCESS' | 'FAILED'
  ): Observable<WebhookSintegre[]> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    if (status) params = params.set('status', status);

    return this.http.get<WebhookSintegre[]>(this.apiUrl, { params });
  }

  getWebhookById(id: string): Observable<WebhookSintegre> {
    return this.http.get<WebhookSintegre>(`${this.apiUrl}/${id}`);
  }

  getDownloadUrl(id: string): Observable<{ url: string }> {
    return this.http.get<{ url: string }>(`${this.apiUrl}/${id}/download`);
  }

  retryDownload(id: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/retry-download`, {});
  }

  reprocessWebhook(id: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/reprocess`, {});
  }

  getMetrics(startDate?: string, endDate?: string): Observable<WebhookMetrics> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return this.http.get<WebhookMetrics>(`${this.apiUrl}/metrics`, { params });
  }

  getFilterOptions(): Observable<FilterOptions> {
    // If we already have the options cached, return them
    if (this.filterOptions) {
      return of(this.filterOptions);
    }

    // Otherwise fetch from the API
    return this.getWebhooks().pipe(
      map((webhooks) => {
        const options: FilterOptions = {
          nomes: this.getUniqueValues(webhooks, 'nome'),
          processos: this.getUniqueValues(webhooks, 'processo'),
          macroProcessos: this.getUniqueValues(webhooks, 'macroProcesso'),
          periodicidades: this.getUniqueValues(webhooks, 'periodicidade'),
          periodicidadesFinais: this.getUniqueValues(
            webhooks,
            'periodicidadeFinal'
          ),
        };
        this.filterOptions = options;
        return options;
      })
    );
  }

  private getUniqueValues(
    webhooks: WebhookSintegre[],
    field: keyof WebhookSintegre
  ): string[] {
    return [
      ...new Set(
        webhooks
          .map((webhook) => webhook[field])
          .filter((value) => value) as string[]
      ),
    ].sort();
  }

  clearFilterOptionsCache(): void {
    this.filterOptions = null;
  }

  getTimeline(filters?: {
    startDate?: string | Date;
    endDate?: string | Date;
    status?: string;
    nome?: string;
    processo?: string;
    macroProcesso?: string;
  }): Observable<TimelineResponse> {
    let params = new HttpParams();
    if (filters) {
      if (filters.startDate) {
        const startDate = new Date(filters.startDate);
        params = params.set('startDate', startDate.toISOString());
      }
      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        params = params.set('endDate', endDate.toISOString());
      }
      if (filters.status) params = params.set('status', filters.status);
      if (filters.nome) params = params.set('nome', filters.nome);
      if (filters.processo) params = params.set('processo', filters.processo);
      if (filters.macroProcesso)
        params = params.set('macroProcesso', filters.macroProcesso);
    }

    return this.http
      .get<TimelineResponse>(`${this.apiUrl}/timeline`, { params })
      .pipe(
        map((response) => {
          // Filter groups based on date range if provided
          if (filters?.startDate || filters?.endDate) {
            const startDate = filters.startDate
              ? new Date(filters.startDate).getTime()
              : 0;
            const endDate = filters.endDate
              ? new Date(filters.endDate).getTime()
              : Infinity;

            response.groups = response.groups
              .map((group) => ({
                ...group,
                events: group.events.filter((event) => {
                  const eventDate = new Date(event.createdAt).getTime();
                  return eventDate >= startDate && eventDate <= endDate;
                }),
              }))
              .filter((group) => group.events.length > 0);
          }
          return response;
        })
      );
  }
}
