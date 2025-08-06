import {
  Component,
  OnInit,
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { Router } from '@angular/router';
import { TokenRefreshService } from '../../services/token-refresh.service';

interface Commit {
  id: string;
  message: string;
  author: string;
  date: string;
  repository: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTabsModule,
    MatDividerModule,
    MatChipsModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  teamMembers = [
    {
      name: 'Celso Ferraira Silva Trombetta Junior',
      role: 'Gerente Inteligencia Mercado',
      avatar: 'assets/avatars/ana.jpg',
    },
    {
      name: 'Gilseu Muhlen',
      role: 'Coordenador Inteligencia Mercado',
      avatar: 'assets/avatars/ana.jpg',
    },
    {
      name: 'Ana Carolina Nobile Tomaziello',
      role: 'Coordenadora de Meteorologia',
      avatar: 'assets/avatars/ana.jpg',
    },
    {
      name: 'José Paulo de Oliveira Flores',
      role: 'Analista Meteorologia Sr',
      avatar: 'assets/avatars/ana.jpg',
    },
    {
      name: 'Rodrigo Garutti Tenorio',
      role: 'Coordenador Inteligencia Mercado',
      avatar: 'assets/avatars/ana.jpg',
    },
    {
      name: 'Diogo Polastrine Duarte Silva',
      role: 'Estagiário',
      avatar: 'assets/avatars/diogo.png',
    },
    {
      name: 'Arthur Rafael Franco de Moraes',
      role: 'Estagiário',
      avatar: 'assets/avatars/mariana.jpg',
    },
  ];

  commits: Record<string, Commit[]> = {
    frontend: [
      {
        id: 'abc123',
        message: 'Implementação do dashboard de análise de ENA',
        author: 'Rafael Santos',
        date: '2023-07-15',
        repository: 'frontend',
      },
      {
        id: 'def456',
        message: 'Correção de bugs no componente de timeline',
        author: 'Mariana Costa',
        date: '2023-07-14',
        repository: 'frontend',
      },
      {
        id: 'ghi789',
        message: 'Melhorias de performance nos gráficos de mapas',
        author: 'Carlos Mendes',
        date: '2023-07-13',
        repository: 'frontend',
      },
    ],
    backend: [
      {
        id: 'jkl012',
        message: 'Otimização de consultas no serviço de preços',
        author: 'Ana Silva',
        date: '2023-07-15',
        repository: 'backend',
      },
      {
        id: 'mno345',
        message: 'Implementação de autenticação OAuth2',
        author: 'Rafael Santos',
        date: '2023-07-14',
        repository: 'backend',
      },
      {
        id: 'pqr678',
        message: 'Atualização do modelo de forecasting',
        author: 'Mariana Costa',
        date: '2023-07-12',
        repository: 'backend',
      },
    ],
    api: [
      {
        id: 'stu901',
        message: 'Adição de endpoints para novos dados CCEE',
        author: 'Carlos Mendes',
        date: '2023-07-15',
        repository: 'api',
      },
      {
        id: 'vwx234',
        message: 'Documentação atualizada com Swagger',
        author: 'Ana Silva',
        date: '2023-07-13',
        repository: 'api',
      },
      {
        id: 'yza567',
        message: 'Implementação de cache para endpoints críticos',
        author: 'Rafael Santos',
        date: '2023-07-11',
        repository: 'api',
      },
    ],
  };

  private router = inject(Router);
  private tokenRefreshService = inject(TokenRefreshService);

  // Signals for reactive state management
  isRefreshing = signal(false);
  tokenInfo = signal<any>(null);

  // Computed properties
  tokenStatus = computed(() => {
    const info = this.tokenInfo();
    if (!info) return 'No token';

    if (info.isExpired) return 'Expired';
    if (info.timeUntilExpiry < 300) return 'Expiring soon';
    return 'Valid';
  });

  constructor(
    private oidcSecurityService: OidcSecurityService,
    private snackBar: MatSnackBar,
    private http: HttpClient
  ) {}

  ngOnInit() {
    // Subscribe to token refresh service
    this.tokenRefreshService.getTokenInfo().subscribe((info) => {
      this.tokenInfo.set(info);
    });

    this.tokenRefreshService.isRefreshInProgress().subscribe((isRefreshing) => {
      this.isRefreshing.set(isRefreshing);
    });

    // Aqui você pode implementar a chamada para API que busca commits reais
    // this.loadCommits();
  }

  // Método para carregar commits via API (implementação futura)
  loadCommits() {
    // Exemplo de implementação futura:
    // this.http.get<Commit[]>('api/commits/frontend').subscribe(data => {
    //   this.commits.frontend = data;
    // });
  }

  // Método para formatar a data de um commit
  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('pt-BR');
  }

  copyAccessTokenToClipboard(): void {
    this.oidcSecurityService.getAccessToken().subscribe((token) => {
      if (token) {
        navigator.clipboard
          .writeText(token)
          .then(() => {
            this.showToast('Access token copied to clipboard', 'success');
          })
          .catch((err) => {
            this.showToast('Error copying access token to clipboard', 'error');
            console.error('Error copying access token to clipboard:', err);
          });
      } else {
        this.showToast('No access token available', 'error');
        console.error('No access token available');
      }
    });
  }

  refreshTokenManually(): void {
    this.tokenRefreshService.refreshToken().subscribe({
      next: (success) => {
        if (success) {
          this.showToast('Token refreshed successfully', 'success');
        } else {
          this.showToast('Failed to refresh token', 'error');
        }
      },
      error: (error) => {
        console.error('Token refresh error:', error);
        this.showToast('Error refreshing token', 'error');
      },
    });
  }

  getTokenTimeDisplay(): string {
    return this.tokenRefreshService.formatTimeUntilExpiry();
  }

  private showToast(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass:
        type === 'success' ? ['success-snackbar'] : ['error-snackbar'],
    });
  }

  navigateToAnalises(): void {
    this.router.navigate(['/analises-ena']);
  }

  // Swagger navigation methods
  navigateToApiMiddle(): void {
    this.router.navigate(['/swagger/api-middle']);
  }

  navigateToBackMiddle(): void {
    this.router.navigate(['/swagger/back-middle']);
  }

  navigateToEstudosMiddle(): void {
    this.router.navigate(['/swagger/estudos-middle']);
  }
}
