import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-estudos-middle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './estudos-middle.component.html',
  styleUrls: ['./estudos-middle.component.css'],
})
export class EstudosMiddleComponent {
  title = 'Estudos Middle Swagger';
  swaggerUrl: SafeResourceUrl;

  constructor(private sanitizer: DomSanitizer) {
    this.swaggerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://tradingenergiarz.com/estudos-middle/api/docs'
    );
  }
}
