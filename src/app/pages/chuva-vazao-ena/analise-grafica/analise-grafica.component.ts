import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import {
  trigger,
  state,
  style,
  animate,
  transition,
} from '@angular/animations';
import { GroupSelecaoMapasComponent } from '../components/group-selecao-mapas/group-selecao-mapas.component';
import { MapasGeograficosComponent } from '../components/mapas-geograficos/mapas-geograficos.component';
import { GraficoEnaComponent } from '../components/grafico-ena/grafico-ena.component';
import { GroupFilterMapasComponent } from '../components/group-filter-mapas/group-filter-mapas.component';
import { GroupSelecaoRainMapasComponent } from '../components/group-selecao-rain-mapas/group-selecao-rain-mapas.component';
import { MapasService } from '../../../services/ENA/mapas.service';

@Component({
  selector: 'app-analises-ena',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    GroupSelecaoMapasComponent,
    MapasGeograficosComponent,
    GraficoEnaComponent,
    GroupFilterMapasComponent,
    GroupSelecaoRainMapasComponent,
  ],
  templateUrl: './analise-grafica.component.html',
  styleUrl: './analise-grafica.component.css',
  animations: [
    trigger('componentAnimation', [
      state(
        'visible',
        style({
          opacity: 1,
        })
      ),
      state(
        'hidden',
        style({
          opacity: 0,
          display: 'none',
        })
      ),
      transition('visible => hidden', [animate('300ms ease-out')]),
      transition('hidden => visible', [animate('300ms ease-in')]),
    ]),
  ],
})
export class AnalisesEnaComponent implements OnInit {
  showMapComponent: boolean = true;
  showParameters: boolean = true;
  animationState: string = 'visible';
  dadosGraficoAtual: any[] = [];
  geoJSONData: any = null;

  @ViewChild('parametersBox') parametersBox!: ElementRef;
  @ViewChild('graphicContent') graphicContent!: ElementRef;
  @ViewChild('mapsContent') mapsContent!: ElementRef;

  constructor(private mapasService: MapasService) {}

  ngOnInit(): void {
    // Load GeoJSON data for maps
    this.loadGeoJSONData();
  }

  atualizarGrafico(dados: any) {
    // Process input data to ensure mapType is set properly
    if (dados && Array.isArray(dados)) {
      // Try to infer mapType if not provided in the data
      dados = dados.map(serie => {
        if (!serie.mapType && serie.nome) {
          // Check for map type in the name
          if (serie.nome.toLowerCase().includes('chuva') || 
              serie.nome.toLowerCase().includes('precip')) {
            serie.mapType = 'chuva';
          } else if (serie.nome.toLowerCase().includes('ena')) {
            serie.mapType = 'ena';
          } else if (serie.nome.toLowerCase().includes('vazao') || 
                    serie.nome.toLowerCase().includes('vaz')) {
            serie.mapType = 'vazao';
          }
        }
        return serie;
      });
    }
    this.dadosGraficoAtual = dados;
  }

  toggleComponents() {
    this.animationState = 'hidden';

    setTimeout(() => {
      this.showMapComponent = !this.showMapComponent;
      this.animationState = 'visible';
    }, 300);
  }

  toggleFullScreen() {
    this.showParameters = !this.showParameters;

    if (this.parametersBox) {
      this.parametersBox.nativeElement.classList.toggle('hidden');
    }

    if (this.graphicContent) {
      this.graphicContent.nativeElement.classList.toggle('expanded');
    }

    if (this.mapsContent) {
      this.mapsContent.nativeElement.classList.toggle('expanded');
    }
  }

  /**
   * Load GeoJSON data for map visualizations
   */
  private loadGeoJSONData() {
    this.mapasService.getGeoJSONData('subbacias').subscribe(
      (data) => {
        this.geoJSONData = data.geoJson;
        console.log('GeoJSON data loaded successfully');
      },
      (error) => {
        console.error('Error loading GeoJSON data:', error);
      }
    );
  }
}
