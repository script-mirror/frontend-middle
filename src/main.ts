import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { provideHttpClient } from '@angular/common/http'; // Add this import

bootstrapApplication(AppComponent, {
  providers: [
    // Add HttpClient provider to the root providers
    provideHttpClient(),
    // Keep all other existing providers
    ...appConfig.providers
  ]
}).catch(err => console.error(err));