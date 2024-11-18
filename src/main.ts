import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from '../../raizen-power-trading-front-middle/app/app.config';
import { AppComponent } from '../../raizen-power-trading-front-middle/app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
