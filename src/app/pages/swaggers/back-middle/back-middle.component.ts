import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-back-middle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './back-middle.component.html',
  styleUrls: ['./back-middle.component.css'],
})
export class BackMiddleComponent {
  title = 'Back Middle Swagger';
  swaggerUrl: SafeResourceUrl;

  constructor(private sanitizer: DomSanitizer) {
    this.swaggerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://tradingenergiarz.com/backend/api/docs'
    );
  }
}
