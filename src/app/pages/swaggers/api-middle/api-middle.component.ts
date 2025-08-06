import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-api-middle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './api-middle.component.html',
  styleUrls: ['./api-middle.component.css'],
})
export class ApiMiddleComponent {
  title = 'API Middle Swagger';
  swaggerUrl: SafeResourceUrl;

  constructor(private sanitizer: DomSanitizer) {
    this.swaggerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://tradingenergiarz.com/api/v2/docs'
    );
  }
}
