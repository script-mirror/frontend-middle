import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GroupSelecaoMapasComponent } from '../../../components/analises-ena/group-selecao-mapas/group-selecao-mapas.component';
import { GraficoEnaComponent } from '../../../components/analises-ena/grafico-ena/grafico-ena.component';
import { GroupFilterMapasComponent } from '../../../components/analises-ena/group-filter-mapas/group-filter-mapas.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MapasService } from '../../../services/ENA/mapas.service';
import { trigger, transition, style, animate, state } from '@angular/animations';
import { GroupSelecaoRainMapasComponent } from "../../../components/analises-ena/group-selecao-rain-mapas/group-selecao-rain-mapas.component";

@Component({
  selector: 'app-analises-ena',
  standalone: true,
  imports: [
    GroupSelecaoMapasComponent,
    GraficoEnaComponent,
    GroupFilterMapasComponent,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    CommonModule,
    GroupSelecaoRainMapasComponent
],
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-out', style({ opacity: 0 }))
      ])
    ]),
    trigger('componentAnimation', [
      state('first', style({
        opacity: 1,
        transform: 'translateY(0)'
      })),
      state('second', style({
        opacity: 0,
        transform: 'translateY(-20px)'
      })),
      transition('first => second', [
        animate('300ms ease-out')
      ]),
      transition('second => first', [
        animate('300ms ease-in')
      ])
    ])
  ],
  templateUrl: './analises-ena.component.html',
  styleUrls: ['./analises-ena.component.css']
})
export class AnalisesEnaComponent {
  @ViewChild('parametersBox') parametersBox!: ElementRef;
  @ViewChild('graphicContent') graphicContent!: ElementRef;

  constructor(private mapasService: MapasService) {}

  showParameters: boolean = true;
  showMapComponent = true;
  animationState = 'first';
  isAnimating = false;

  toggleFullScreen() {
    this.showParameters = !this.showParameters;
    if (this.showParameters) {
      this.parametersBox.nativeElement.classList.remove('hidden');
      this.graphicContent.nativeElement.classList.remove('expanded');
    } else {
      this.parametersBox.nativeElement.classList.add('hidden');
      this.graphicContent.nativeElement.classList.add('expanded');
    }
  }

  toggleComponents() {
    if (this.isAnimating) return;
    
    this.isAnimating = true;
    this.animationState = this.animationState === 'first' ? 'second' : 'first';
    
    setTimeout(() => {
      this.showMapComponent = !this.showMapComponent;
      this.animationState = this.animationState === 'first' ? 'second' : 'first';
      setTimeout(() => {
        this.isAnimating = false;
      }, 300);
    }, 300);
  }

  fetchModelosDisponiveis(event: any) {}

  dadosGraficoAtual: any[] = [];

  atualizarGrafico(dados: any[]) {
    if (dados && Array.isArray(dados)) {
        this.dadosGraficoAtual = [...dados]; 
    }
}
}