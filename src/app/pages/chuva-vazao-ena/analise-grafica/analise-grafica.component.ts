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
import { MaterialModule } from '../../../modules/material.module';
import { MatExpansionModule } from '@angular/material/expansion';
import { NgxEchartsModule, provideEcharts } from 'ngx-echarts';
import { GeographicMapsComponent } from '../components/geographic-maps/geographic-maps.component';
import { Map } from '../../../services/ENA/mapas.service';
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
    MaterialModule,
    MatExpansionModule,
    NgxEchartsModule,
    GeographicMapsComponent,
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
  dadosGraficoAtual: Map[] = [];
  geoJSONData: any = null;
  mapasEscolhidos: Map[] = [];
  @ViewChild('parametersBox') parametersBox!: ElementRef;
  @ViewChild('graphicContent') graphicContent!: ElementRef;
  @ViewChild('mapsContent') mapsContent!: ElementRef;

  constructor(private mapasService: MapasService) {}

  ngOnInit(): void {
    // Load GeoJSON data for maps
    this.loadGeoJSONData();
  }

  atualizarGrafico(mapas: Map[]) {
    this.dadosGraficoAtual = mapas;
  }

  defineMapasEscolhidos(mapas: Map[]) {
    this.mapasEscolhidos = mapas;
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
