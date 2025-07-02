import { Injectable, inject } from '@angular/core';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { Observable, BehaviorSubject, timer, of } from 'rxjs';
import { switchMap, tap, catchError, filter, take } from 'rxjs/operators';

export interface TokenInfo {
  accessToken: string | null;
  idToken: string | null;
  refreshToken: string | null;
  expiresAt: Date | null;
  isExpired: boolean;
  timeUntilExpiry: number; // in seconds
}

@Injectable({
  providedIn: 'root'
})
export class TokenRefreshService {
  private oidcSecurityService = inject(OidcSecurityService);
  private tokenInfo$ = new BehaviorSubject<TokenInfo | null>(null);
  private refreshInProgress$ = new BehaviorSubject<boolean>(false);

  constructor() {
    // Initialize token monitoring
    this.initializeTokenMonitoring();
  }

  /**
   * Get current token information as observable
   */
  getTokenInfo(): Observable<TokenInfo | null> {
    return this.tokenInfo$.asObservable();
  }

  /**
   * Check if refresh is currently in progress
   */
  isRefreshInProgress(): Observable<boolean> {
    return this.refreshInProgress$.asObservable();
  }

  /**
   * Manually refresh the token
   */
  refreshToken(): Observable<boolean> {
    if (this.refreshInProgress$.value) {
      // Return the current refresh operation
      return this.refreshInProgress$.pipe(
        filter(inProgress => !inProgress),
        take(1),
        switchMap(() => of(true))
      );
    }

    this.refreshInProgress$.next(true);

    return this.oidcSecurityService.forceRefreshSession().pipe(
      tap((result) => {
        if (result.isAuthenticated) {
          this.updateTokenInfo();
          console.log('Token refresh successful');
        } else {
          console.warn('Token refresh failed - user not authenticated');
        }
      }),
      switchMap((result) => of(result.isAuthenticated)),
      catchError((error) => {
        console.error('Token refresh error:', error);
        return of(false);
      }),
      tap(() => {
        this.refreshInProgress$.next(false);
      })
    );
  }

  /**
   * Check if token needs refresh (within 5 minutes of expiry)
   */
  shouldRefreshToken(): boolean {
    const tokenInfo = this.tokenInfo$.value;
    return tokenInfo ? tokenInfo.timeUntilExpiry < 300 : false; // 5 minutes
  }

  /**
   * Get time until token expiry in seconds
   */
  getTimeUntilExpiry(): number {
    const tokenInfo = this.tokenInfo$.value;
    return tokenInfo ? tokenInfo.timeUntilExpiry : 0;
  }

  /**
   * Initialize token monitoring and automatic refresh
   */
  private initializeTokenMonitoring(): void {
    // Update token info initially
    this.updateTokenInfo();

    // Monitor authentication state changes
    this.oidcSecurityService.checkAuth().subscribe(() => {
      this.updateTokenInfo();
    });

    // Set up periodic token checking (every 5 minutes)
    timer(0, 300000).subscribe(() => {
      this.updateTokenInfo();
      
      // Auto-refresh if token is about to expire
      if (this.shouldRefreshToken() && !this.refreshInProgress$.value) {
        console.log('Auto-refreshing token due to upcoming expiry');
        this.refreshToken().subscribe();
      }
    });
  }

  /**
   * Update the current token information
   */
  private updateTokenInfo(): void {
    this.oidcSecurityService.getAccessToken().subscribe(accessToken => {
      this.oidcSecurityService.getIdToken().subscribe(idToken => {
        this.oidcSecurityService.getRefreshToken().subscribe(refreshToken => {
          const tokenInfo = this.calculateTokenInfo(accessToken, idToken, refreshToken);
          this.tokenInfo$.next(tokenInfo);
        });
      });
    });
  }

  /**
   * Calculate token information including expiry
   */
  private calculateTokenInfo(
    accessToken: string | null, 
    idToken: string | null, 
    refreshToken: string | null
  ): TokenInfo {
    let expiresAt: Date | null = null;
    let timeUntilExpiry = 0;
    let isExpired = true;

    if (accessToken) {
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        expiresAt = new Date(payload.exp * 1000);
        timeUntilExpiry = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
        isExpired = timeUntilExpiry <= 0;
      } catch (error) {
        console.error('Error parsing access token:', error);
      }
    }

    return {
      accessToken,
      idToken,
      refreshToken,
      expiresAt,
      isExpired,
      timeUntilExpiry
    };
  }

  /**
   * Format time until expiry for display
   */
  formatTimeUntilExpiry(): string {
    const seconds = this.getTimeUntilExpiry();
    
    if (seconds <= 0) return 'Expired';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  }
}
