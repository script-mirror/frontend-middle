import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import {
  WebhookSintegreService,
  WebhookSintegre,
  WebhookMetrics,
  FilterOptions,
} from '../../services/webhook-sintegre.service';
import { catchError, finalize, of } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-webhook-sintegre',
  templateUrl: './webhook-sintegre.component.html',
  styleUrls: ['./webhook-sintegre.component.css'],
})
export class WebhookSintegreComponent implements OnInit {
  displayedColumns: string[] = [
    'nome',
    'processo',
    'dataProduto',
    'macroProcesso',
    'periodicidade',
    'periodicidadeFinal',
    'downloadStatus',
    'errorMessage',
    'createdAt',
    'updatedAt',
    'actions',
  ];
  dataSource: MatTableDataSource<WebhookSintegre>;
  metrics!: WebhookMetrics;
  filterForm: FormGroup;
  statusOptions = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'SUCCESS', label: 'Success' },
    { value: 'FAILED', label: 'Failed' },
  ];

  // Filter options
  filterOptions: FilterOptions = {
    nomes: [],
    processos: [],
    macroProcessos: [],
    periodicidades: [],
    periodicidadesFinais: [],
  };

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  downloadingIds = new Set<string>();
  reprocessingIds = new Set<string>();
  retryingDownloadIds = new Set<string>();

  constructor(
    private webhookService: WebhookSintegreService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.dataSource = new MatTableDataSource<WebhookSintegre>();
    this.filterForm = this.fb.group({
      startDate: [''],
      endDate: [''],
      status: [''],
      nome: [''],
      processo: [''],
      dataProduto: [''],
      macroProcesso: [''],
      periodicidade: [''],
      periodicidadeFinal: [''],
      errorMessage: [''],
    });

    // Setup filter predicate for the data source
    this.dataSource.filterPredicate = (
      data: WebhookSintegre,
      filter: string
    ) => {
      const searchTerms = JSON.parse(filter);

      const matchTerms = Object.keys(searchTerms).every((key) => {
        const value = searchTerms[key];
        if (!value) return true; // Skip empty filters

        switch (key) {
          case 'status':
            return data.downloadStatus === value;
          case 'startDate':
            return !value || new Date(data.createdAt) >= new Date(value);
          case 'endDate':
            return !value || new Date(data.createdAt) <= new Date(value);
          default:
            const fieldValue = (data as any)[key];
            return !value || fieldValue === value; // Exact match for select fields
        }
      });

      return matchTerms;
    };
  }

  ngOnInit(): void {
    this.loadFilterOptions();
    this.loadData();
    this.loadMetrics();

    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  loadFilterOptions(): void {
    this.webhookService.getFilterOptions().subscribe((options) => {
      this.filterOptions = options;
    });
  }

  applyFilters(): void {
    const filterValues = this.filterForm.value;

    // Update backend filters (date and status)
    if (this.hasBackendFilters(filterValues)) {
      this.loadData();
      this.loadMetrics();
    }

    // Apply local filters
    this.dataSource.filter = JSON.stringify(filterValues);
  }

  private hasBackendFilters(filterValues: any): boolean {
    return (
      filterValues.startDate || filterValues.endDate || filterValues.status
    );
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadData(): void {
    const filters = this.filterForm.value;
    this.webhookService
      .getWebhooks(filters.startDate, filters.endDate, filters.status)
      .subscribe((data) => {
        // Ensure each webhook has a valid ID
        this.dataSource.data = data.map((webhook) => {
          if (!webhook.id) {
            console.warn('Webhook missing ID:', webhook);
          }
          return webhook;
        });
      });
  }

  loadMetrics(): void {
    const filters = this.filterForm.value;
    this.webhookService
      .getMetrics(filters.startDate, filters.endDate)
      .subscribe((data) => {
        this.metrics = data;
      });
  }

  downloadFile(id: string | undefined): void {
    if (!id) {
      this.snackBar.open(
        'Error: Invalid webhook ID. Please try again or contact support.',
        'Close',
        { duration: 5000 }
      );
      return;
    }

    if (this.downloadingIds.has(id)) {
      return; // Prevent multiple simultaneous downloads
    }

    console.log('Downloading webhook with ID:', id); // Debug log
    this.downloadingIds.add(id);
    this.webhookService
      .getDownloadUrl(id)
      .pipe(
        catchError((error) => {
          console.error('Error downloading webhook:', error); // Debug log
          this.snackBar.open(
            'Error downloading file. Please try again later.',
            'Close',
            { duration: 5000 }
          );
          return of({ url: null });
        }),
        finalize(() => {
          this.downloadingIds.delete(id);
        })
      )
      .subscribe((response) => {
        if (response.url) {
          // Create a hidden anchor element to trigger the download
          const link = document.createElement('a');
          link.href = response.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          this.snackBar.open('Download started!', 'Close', { duration: 3000 });
        }
      });
  }

  retryDownload(id: string | undefined): void {
    if (!id) {
      this.snackBar.open(
        'Error: Invalid webhook ID. Please try again or contact support.',
        'Close',
        { duration: 5000 }
      );
      return;
    }

    if (this.retryingDownloadIds.has(id)) {
      return; // Prevent multiple simultaneous retry requests
    }

    console.log('Retrying download for webhook with ID:', id);
    this.retryingDownloadIds.add(id);
    this.webhookService
      .retryDownload(id)
      .pipe(
        catchError((error) => {
          console.error('Error retrying download:', error);
          this.snackBar.open(
            'Error retrying download. Please try again later.',
            'Close',
            { duration: 5000 }
          );
          return of(null);
        }),
        finalize(() => {
          this.retryingDownloadIds.delete(id);
        })
      )
      .subscribe(() => {
        this.snackBar.open(
          'Download retry request sent successfully!',
          'Close',
          {
            duration: 3000,
          }
        );
        // Reload the data to reflect the new status
        this.loadData();
        this.loadMetrics();
      });
  }

  reprocessWebhook(id: string | undefined): void {
    if (!id) {
      this.snackBar.open(
        'Error: Invalid webhook ID. Please try again or contact support.',
        'Close',
        { duration: 5000 }
      );
      return;
    }

    if (this.reprocessingIds.has(id)) {
      return; // Prevent multiple simultaneous reprocess requests
    }

    console.log('Reprocessing webhook with ID:', id);
    this.reprocessingIds.add(id);
    this.webhookService
      .reprocessWebhook(id)
      .pipe(
        catchError((error) => {
          console.error('Error reprocessing webhook:', error);
          this.snackBar.open(
            'Error reprocessing webhook. Please try again later.',
            'Close',
            { duration: 5000 }
          );
          return of(null);
        }),
        finalize(() => {
          this.reprocessingIds.delete(id);
        })
      )
      .subscribe(() => {
        this.snackBar.open('Reprocess request sent successfully!', 'Close', {
          duration: 3000,
        });
        // Reload the data to reflect the new status
        this.loadData();
        this.loadMetrics();
      });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'SUCCESS':
        return 'green';
      case 'FAILED':
        return 'red';
      default:
        return 'orange';
    }
  }

  setToday(): void {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    this.filterForm.patchValue({
      startDate: todayStart,
      endDate: todayEnd,
    });
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.dataSource.filter = '';
    this.webhookService.clearFilterOptionsCache();
    this.loadFilterOptions();
  }

  getUniqueErrorMessages(): string[] {
    return [
      ...new Set(
        this.dataSource.data
          .map((webhook) => webhook.errorMessage)
          .filter((msg) => msg) as string[]
      ),
    ].sort();
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString; // Return original if invalid date

    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}`;
  }

  formatPeriodicidade(periodicidadeString: string): string {
    if (!periodicidadeString) return '';

    // Check if it's already in date format (contains 'T')
    if (periodicidadeString.includes('T')) {
      return this.formatDate(periodicidadeString);
    }

    return periodicidadeString; // Return as-is if not a date
  }

  copyWebhookJson(webhook: WebhookSintegre): void {
    // Extrair o filename do s3Key
    const filename = webhook.s3Key
      ? webhook.s3Key.split('_').slice(1).join('_') // Pega tudo após o primeiro underscore
      : webhook.filename; // Fallback para o filename original se disponível

    const webhookData = {
      dataProduto: webhook.dataProduto,
      filename: filename,
      macroProcesso: webhook.macroProcesso,
      nome: webhook.nome,
      periodicidade: webhook.periodicidade,
      periodicidadeFinal: webhook.periodicidadeFinal,
      processo: webhook.processo,
      s3Key: webhook.s3Key,
      url: webhook.url,
      webhookId: webhook.id,
    };

    navigator.clipboard
      .writeText(JSON.stringify(webhookData, null, 2))
      .then(() => {
        this.snackBar.open('Webhook JSON copied to clipboard', 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'bottom',
        });
      })
      .catch(() => {
        this.snackBar.open('Failed to copy webhook JSON', 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'bottom',
        });
      });
  }
}
