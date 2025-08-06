import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SwaggerAuthService } from '../../../services/swagger-auth.service';

@Component({
  selector: 'app-swagger-auth-modal',
  standalone: true,
  template: `
    <div class="auth-modal">
      <h2 mat-dialog-title>Acesso ao Swagger</h2>

      <mat-dialog-content>
        <p>Para acessar a documentação do Swagger, insira a senha:</p>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Senha</mat-label>
          <input
            matInput
            [type]="hidePassword() ? 'password' : 'text'"
            [(ngModel)]="password"
            (keyup.enter)="authenticate()"
            placeholder="Digite a senha"
            autocomplete="off"
          />
          <button
            mat-icon-button
            matSuffix
            (click)="togglePasswordVisibility()"
            type="button"
          >
            <mat-icon>{{
              hidePassword() ? 'visibility' : 'visibility_off'
            }}</mat-icon>
          </button>
        </mat-form-field>

        @if (errorMessage()) {
        <div class="error-message">
          {{ errorMessage() }}
        </div>
        }
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="cancel()">Cancelar</button>
        <button mat-raised-button color="primary" (click)="authenticate()">
          Acessar
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [
    `
      .auth-modal {
        min-width: 400px;
        padding: 16px;
        color: #ffffff;
      }

      .auth-modal h2 {
        color: #ffffff !important;
        margin-bottom: 16px;
      }

      .auth-modal p {
        color: #ffffff !important;
        margin-bottom: 16px;
      }

      .full-width {
        width: 100%;
        margin: 16px 0;
      }

      .error-message {
        color: #f44336 !important;
        font-size: 14px;
        margin-top: 8px;
        font-weight: 500;
      }

      mat-dialog-actions {
        margin-top: 16px;
      }

      :host ::ng-deep .mat-mdc-form-field-input-control input {
        color: #ffffff !important;
      }

      :host ::ng-deep .mat-mdc-floating-label {
        color: #ffffff !important;
      }

      :host ::ng-deep .mat-mdc-form-field-required-marker {
        color: #ffffff !important;
      }
    `,
  ],
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
})
export class SwaggerAuthModalComponent {
  private authService = inject(SwaggerAuthService);
  private dialogRef = inject(MatDialogRef<SwaggerAuthModalComponent>);

  password = '';
  hidePassword = signal(true);
  errorMessage = signal('');

  togglePasswordVisibility(): void {
    this.hidePassword.update((value) => !value);
  }

  authenticate(): void {
    if (!this.password.trim()) {
      this.errorMessage.set('Por favor, insira a senha');
      return;
    }

    const isValid = this.authService.authenticate(this.password);

    if (isValid) {
      this.dialogRef.close(true);
    } else {
      this.errorMessage.set('Senha incorreta. Tente novamente.');
      this.password = '';
    }
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
