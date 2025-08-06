import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SwaggerAuthService {
  private readonly SWAGGER_PASSWORD = 'middleswagger'; // Senha hardcoded para nível frontend
  private readonly AUTH_KEY = 'swagger_authenticated';

  // Signal para controlar o estado de autenticação
  isAuthenticated = signal<boolean>(this.checkStoredAuth());

  constructor() {}

  private checkStoredAuth(): boolean {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem(this.AUTH_KEY) === 'true';
    }
    return false;
  }

  authenticate(password: string): boolean {
    const isValid = password === this.SWAGGER_PASSWORD;

    if (isValid) {
      this.isAuthenticated.set(true);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(this.AUTH_KEY, 'true');
      }
    }

    return isValid;
  }

  logout(): void {
    this.isAuthenticated.set(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(this.AUTH_KEY);
    }
  }
}
