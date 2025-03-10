import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GroupSelecaoMapasComponent } from '../../../components/analises-ena/group-selecao-mapas/group-selecao-mapas.component';
import { GraficoEnaComponent } from '../../../components/analises-ena/grafico-ena/grafico-ena.component';
import { GroupFilterMapasComponent } from '../../../components/analises-ena/group-filter-mapas/group-filter-mapas.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MapasService } from '../../../services/ENA/mapas.service';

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
  ],
  templateUrl: './analises-ena.component.html',
  styleUrls: ['./analises-ena.component.css']
})
export class AnalisesEnaComponent {
  @ViewChild('parametersBox') parametersBox!: ElementRef;
  @ViewChild('graphicContent') graphicContent!: ElementRef;

  constructor(private mapasService: MapasService) {}

  showParameters: boolean = true;

  toggleParameters() {
    this.showParameters = !this.showParameters;
    if (this.showParameters) {
      this.parametersBox.nativeElement.classList.remove('hidden');
      this.graphicContent.nativeElement.classList.remove('expanded');
    } else {
      this.parametersBox.nativeElement.classList.add('hidden');
      this.graphicContent.nativeElement.classList.add('expanded');
    }
  }

  fetchModelosDisponiveis(event: any) {}

  dadosGraficoAtual: any[] = [];

  atualizarGrafico(dados: any[]) {
    if (dados && Array.isArray(dados)) {
        this.dadosGraficoAtual = [...dados]; 
    }
}
}