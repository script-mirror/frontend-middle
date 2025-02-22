import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface WebhookSintegre {
  _id: string; // Required for actions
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
}
