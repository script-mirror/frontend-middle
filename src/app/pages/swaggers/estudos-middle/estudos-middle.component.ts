import { Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { SwaggerAuthService } from '../../../services/swagger-auth.service';
import { SwaggerAuthModalComponent } from '../components/swagger-auth-modal.component';

@Component({
  selector: 'app-estudos-middle',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatCardModule, MatIconModule],
  templateUrl: './estudos-middle.component.html',
  styleUrls: ['./estudos-middle.component.css'],
})
export class EstudosMiddleComponent implements OnInit {
  title = 'Estudos Middle Swagger';
  swaggerUrl: SafeResourceUrl;

  private authService = inject(SwaggerAuthService);
  private dialog = inject(MatDialog);
  private sanitizer = inject(DomSanitizer);

  // Computed signal que reage ao estado de autenticação
  isAuthenticated = computed(() => this.authService.isAuthenticated());

  constructor() {
    this.swaggerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://tradingenergiarz.com/estudos-middle/api/docs'
    );
  }

  ngOnInit(): void {
    if (!this.isAuthenticated()) {
      this.openAuthModal();
    }
  }

  openAuthModal(): void {
    const dialogRef = this.dialog.open(SwaggerAuthModalComponent, {
      width: '450px',
      disableClose: true,
      panelClass: 'swagger-auth-dialog',
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (!result) {
        // Se o usuário cancelou, redireciona para home ou página anterior
        window.history.back();
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.openAuthModal();
  }
}
