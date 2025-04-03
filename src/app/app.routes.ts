import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { AnaliseGraficaComponent } from './pages/chuva-vazao-ena/analise-grafica/analise-grafica.component';
import { CalculadoraPldComponent } from './pages/PLD/calculadora-pld/calculadora-pld.component';
import { GerarChuvaComponent } from './pages/chuva-vazao-ena/gerar-chuva/gerar-chuva.component';
import { autoLoginPartialRoutesGuard } from 'angular-auth-oidc-client';

export const routes: Routes = [
  { 
    path: '', 
    component: HomeComponent 
  },
  {
    path: 'analises-ena',
    component: AnaliseGraficaComponent,
    canActivate: [autoLoginPartialRoutesGuard],
  },
  { 
    path: 'calculadora-pld', 
    component: CalculadoraPldComponent 
  },
  { 
    path: 'gerar-chuva', 
    component: GerarChuvaComponent 
  },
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
