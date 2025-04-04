import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { geoJSON, Map } from '../../../../services/ENA/mapas.service';
import { MapasService } from '../../../../services/ENA/mapas.service';
import {
  MatCard,
  MatCardHeader,
  MatCardTitle,
  MatCardContent,
} from '@angular/material/card';
import { NgIf } from '@angular/common';
import L from 'leaflet';
import { forkJoin, firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-geographic-maps',
  standalone: true,
  imports: [MatCard, MatCardHeader, MatCardTitle, MatCardContent, NgIf],
  templateUrl: './geographic-maps.component.html',
  styleUrl: './geographic-maps.component.css',
})
export class GeographicMapsComponent implements OnInit, OnDestroy {
  @Input() mapID!: string;
  mapAvailable = false;
  @Output() mapAvailableChange = new EventEmitter<boolean>();
  geoJSONData: geoJSON | null = null;
  mapData: Map | null = null;
  idLeaflet: string = '';
  private map: L.Map | null = null;

  constructor(private mapasService: MapasService) {}

  ngOnInit() {
    this.idLeaflet = 'leaftlet-' + this.mapID;
    this.loadData();
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private async getRainfallMap(mapID: string): Promise<Map> {
    const map = await firstValueFrom(this.mapasService.getMapById(this.mapID));
    if (map.mapType == 'chuva') {
      this.mapAvailableChange.emit(true);
      return map;
    }
    const idRainfallMap = map.relatedMaps?.find(
      (relatedMap) => relatedMap.type === 'chuva'
    )?.mapId;
    if (idRainfallMap) {
      this.mapAvailableChange.emit(true);
      return await firstValueFrom(this.mapasService.getMapById(idRainfallMap));
    }

    this.mapAvailableChange.emit(false);
    throw new Error('Rainfall map not found');
  }

  private loadData() {
    forkJoin({
      geoJSONData: this.mapasService.getGeoJSONData('subbacias'),
      mapData: this.getRainfallMap(this.mapID),
    }).subscribe((results) => {
      this.geoJSONData = results.geoJSONData;
      this.mapData = results.mapData;
      console.log('Data loaded successfully');

      // Load rainfall data into GeoJSON
      this.loadRainfallDataIntoGeoJSON();

      // Initialize map after data is loaded
      this.setupLeafletMap();
    });
  }

  private loadRainfallDataIntoGeoJSON() {
    if (this.geoJSONData && this.mapData) {
      const mapSubbacias = this.mapData?.data.find(
        (content) => content.agrupamento === 'subbacia'
      );

      this.geoJSONData.geoJson.features.forEach((feature) => {
        feature.properties.valorChuva = mapSubbacias?.valoresMapa.find(
          (valueContent) =>
            valueContent.valorAgrupamento === feature.properties.cod
        )?.valor;
      });
    }
  }

  private setupLeafletMap() {
    // If map already exists, remove it
    if (this.map) {
      this.map.remove();
    }

    const container = document.getElementById(this.idLeaflet);
    if (!container) {
      console.error(`Map container with ID ${this.idLeaflet} not found`);
      return;
    }

    this.map = L.map(this.idLeaflet, {
      center: [-14.24, -60.18],
      zoom: 3,
      worldCopyJump: true,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      minZoom: 2,
      attribution: '© OpenStreetMap contributors',
    }).addTo(this.map);

    this.plotRainfallMap(this.map);
  }

  private onEachFeature = (feature: any, layer: any) => {
    layer.on('mouseover', () => {
      layer
        .bindTooltip(`${this.formatDataLikeTable(feature.properties)}`)
        .openTooltip();
    });
  };

  getColor(mm_chuva: number): string {
    const colorMap = [
      { threshold: 200, color: '#ffffff' },
      { threshold: 150, color: '#e1ffff' },
      { threshold: 100, color: '#b3f0fb' },
      { threshold: 75, color: '#95d2f9' },
      { threshold: 50, color: '#2585f0' },
      { threshold: 40, color: '#0c68ce' },
      { threshold: 30, color: '#73fd8b' },
      { threshold: 25, color: '#39d52b' },
      { threshold: 20, color: '#3ba933' },
      { threshold: 15, color: '#ffe67b' },
      { threshold: 10, color: '#FFBD4A' },
      { threshold: 5, color: '#fd5c22' },
      { threshold: 1, color: '#B91D22' },
      { threshold: 0, color: '#F7596F' },
      { threshold: -Infinity, color: '#a9a9a9' },
    ];

    const colorItem = colorMap.find((item) => mm_chuva > item.threshold);
    return colorItem ? colorItem.color : '#a9a9a9';
  }

  getStyleMap = (feature: any) => {
    return {
      fillColor: this.getColor(feature.properties.valorChuva),
      weight: 1,
      opacity: 1,
      color: 'black',
      dashArray: '1',
      fillOpacity: 0.7,
    };
  };

  private plotRainfallMap(map: L.Map) {
    if (!this.geoJSONData) {
      console.error('GeoJSON data is not loaded');
      return;
    }

    L.geoJSON(this.geoJSONData.geoJson, {
      onEachFeature: this.onEachFeature,
      style: this.getStyleMap,
    }).addTo(map);
  }

  private formatDataLikeTable(data: any) {
    let table = '<table>';
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        table += `<tr><td>${key}</td><td>${data[key]}</td></tr>`;
      }
    }
    table += '</table>';
    return table;
  }
}
