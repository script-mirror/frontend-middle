import { Routes } from '@angular/router';
import { AnalisesEnaComponent } from './pages/ENA/analises-ena/analises-ena.component';
import { HomeComponent } from './pages/home/home.component';
import { CalculadoraPldComponent } from './pages/PLD/calculadora-pld/calculadora-pld.component';

import { autoLoginPartialRoutesGuard } from 'angular-auth-oidc-client';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'analises-ena',
    component: AnalisesEnaComponent,
    canActivate: [autoLoginPartialRoutesGuard],
  },
  { path: 'calculadora-pld', component: CalculadoraPldComponent },
  {
    path: 'webhook-sintegre',
    loadChildren: () =>
      import('./pages/webhook-sintegre/webhook-sintegre.module').then(
        (m) => m.WebhookSintegreModule
      ),
  },
  {
    path: 'webhook-timeline',
    loadChildren: () =>
      import('./pages/webhook-timeline/webhook-timeline.module').then(
        (m) => m.WebhookTimelineModule
      ),
  },
];
