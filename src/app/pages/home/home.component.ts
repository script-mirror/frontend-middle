import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { OidcSecurityService } from 'angular-auth-oidc-client';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [MatButtonModule, MatSnackBarModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  constructor(
    private oidcSecurityService: OidcSecurityService,
    private snackBar: MatSnackBar
  ) {}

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

  private showToast(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass:
        type === 'success' ? ['success-snackbar'] : ['error-snackbar'],
    });
  }
}
