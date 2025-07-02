import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  Renderer2,
  ElementRef,
  ViewChild,
  AfterViewInit,
} from '@angular/core';
import { geoJSON, Map } from '../../../../services/ENA/mapas.service';
import { MapasService } from '../../../../services/ENA/mapas.service';
import {
  MatCard,
  MatCardHeader,
  MatCardTitle,
  MatCardContent,
} from '@angular/material/card';
import { NgIf, NgClass } from '@angular/common';
import * as L from 'leaflet';
import { forkJoin, firstValueFrom } from 'rxjs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-geographic-maps',
  standalone: true,
  imports: [
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatTooltipModule,
    MatIconModule,
  ],
  templateUrl: './geographic-maps.component.html',
  styleUrl: './geographic-maps.component.css',
})
export class GeographicMapsComponent
  implements OnInit, OnDestroy, AfterViewInit
{
  @Input() mapID!: string;
  mapAvailable = false;
  @Output() mapAvailableChange = new EventEmitter<boolean>();
  geoJSONData: geoJSON | null = null;
  mapData: Map | null = null;
  idLeaflet: string = '';
  private map: L.Map | null = null;
  @ViewChild('cardHeader') cardHeader!: ElementRef;
  private legendControl: L.Control | null = null;

  showLegend: boolean = false;
  showMap: boolean = true;

  constructor(
    private mapasService: MapasService,
    private renderer: Renderer2
  ) {}

  ngOnInit() {
    this.idLeaflet = 'leaftlet-' + this.mapID;
    this.loadData();

    // Emit that the map is available (but don't change visibility state)
    // this.mapAvailableChange.emit(true);
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    // If the component is destroyed, notify parent
    this.mapAvailableChange.emit(false);
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.adjustTextContrastIfNeeded();
    }, 0);
  }

  toggleLegend(): void {
    // Toggle the flag
    this.showLegend = !this.showLegend;

    // Update the legend display
    this.updateLegendDisplay();
  }

  toggleMap(): void {
    // Toggle visibility without affecting availability
    this.showMap = !this.showMap;

    // If the map is now being shown, make sure it renders properly
    if (this.showMap && this.map) {
      setTimeout(() => {
        this.map?.invalidateSize();
      }, 100);
    }
  }

  private updateLegendDisplay(): void {
    if (!this.map) return;

    // Always remove existing legend first
    if (this.legendControl) {
      this.legendControl.remove();
      this.legendControl = null;
    }

    // Create and add new legend if needed
    if (this.showLegend) {
      this.createLegend(this.map);
    }
  }

  private adjustTextContrastIfNeeded() {
    try {
      const headerElement = document.querySelector(
        `mat-card-header[style*="${this.mapData?.color || 'transparent'}"]`
      );

      if (headerElement && this.mapData?.color) {
        const isLightColor = this.isLightColor(this.mapData.color);

        if (isLightColor) {
          this.renderer.addClass(headerElement, 'light-background');
        } else {
          this.renderer.removeClass(headerElement, 'light-background');
        }
      }
    } catch (error) {
      console.error('Error adjusting text contrast:', error);
    }
  }

  private isLightColor(color: string): boolean {
    let r, g, b;
    if (color.startsWith('#')) {
      const hex = color.substring(1);
      r = parseInt(hex.substring(0, 2), 16);
      g = parseInt(hex.substring(2, 4), 16);
      b = parseInt(hex.substring(4, 6), 16);
    } else if (color.startsWith('rgb')) {
      const rgb = color.match(/\d+/g);
      if (rgb && rgb.length >= 3) {
        r = parseInt(rgb[0]);
        g = parseInt(rgb[1]);
        b = parseInt(rgb[2]);
      } else {
        return false;
      }
    } else {
      return false;
    }

    const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
    return brightness > 128;
  }

  private async getRainfallMap(mapID: string): Promise<Map> {
    const map = await firstValueFrom(this.mapasService.getMapById(this.mapID));

    if (!map.color) {
      map.color = map.mapType === 'chuva' ? '#3ba933' : '#2585f0';
    }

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
    }).subscribe({
      next: (results) => {
        this.geoJSONData = results.geoJSONData;
        this.mapData = results.mapData;
        console.log('Data loaded successfully');

        this.loadRainfallDataIntoGeoJSON();
        this.setupLeafletMap();

        setTimeout(() => {
          this.adjustTextContrastIfNeeded();
        }, 100);
      },
      error: (error) => {
        console.error('Error loading data:', error);
        this.mapAvailableChange.emit(false);
      },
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

    this.showLegend = false;
    // Don't set showMap to true here to keep it initially collapsed
  }

  private onEachFeature = (feature: any, layer: any) => {
    layer.on('mouseover', () => {
      layer
        .bindTooltip(`${this.formatDataLikeTable(feature.properties)}`)
        .openTooltip();
    });
  };

  private getColorRanges(): Array<{ threshold: number; color: string }> {
    return [
      { threshold: 200, color: '#a9a9a9' }, // Values > 200 should be #a9a9a9
      { threshold: 150, color: '#F7596F' },
      { threshold: 100, color: '#B91D22' },
      { threshold: 75, color: '#fd5c22' },
      { threshold: 50, color: '#FFBD4A' },
      { threshold: 40, color: '#ffe67b' },
      { threshold: 30, color: '#3ba933' },
      { threshold: 25, color: '#39d52b' },
      { threshold: 20, color: '#73fd8b' },
      { threshold: 15, color: '#0c68ce' },
      { threshold: 10, color: '#2585f0' },
      { threshold: 5, color: '#95d2f9' },
      { threshold: 1, color: '#b3f0fb' },
      { threshold: 0, color: '#e1ffff' },
      { threshold: -Infinity, color: 'transparent' }, // Values < 0 should be transparent
    ];
  }

  getColor(mm_chuva: number): string {
    if (mm_chuva === null || mm_chuva === undefined) {
      return 'transparent'; // Transparent for no data
    }

    const colorRanges = this.getColorRanges();
    for (const range of colorRanges) {
      if (mm_chuva > range.threshold) {
        return range.color;
      }
    }

    return 'transparent'; // Default fallback
  }

  private createLegend(map: L.Map): void {
    const legend = new L.Control({ position: 'bottomright' });

    legend.onAdd = () => {
      const div = L.DomUtil.create('div', 'leaflet-legend');

      div.style.backgroundColor = 'rgba(40, 40, 40, 0.9)';
      div.style.color = '#fff';
      div.style.padding = '8px';
      div.style.borderRadius = '4px';
      div.style.maxWidth = '180px';
      div.style.fontSize = '12px';

      div.innerHTML =
        '<div style="text-align:center; font-weight:bold; margin-bottom:5px;">Precipitação (mm)</div>';

      const colorRanges = this.getColorRanges();
      let legendItems = [];

      // Start with "Sem dados"
      legendItems.push(
        `<div style="display:flex; align-items:center; margin-bottom:4px;">
          <div style="width:14px; height:14px; background-color:#a9a9a9; margin-right:5px; border:1px solid #fff;"></div>
          <span>Sem dados</span>
        </div>`
      );

      // Special case for 0
      const zeroColor =
        colorRanges.find((r) => r.threshold === 0)?.color || '#F7596F';
      legendItems.push(
        `<div style="display:flex; align-items:center; margin-bottom:4px;">
          <div style="width:14px; height:14px; background-color:${zeroColor}; margin-right:5px; border:1px solid #fff;"></div>
          <span>0 ></span>
        </div>`
      );

      // Create specific entries for important thresholds to ensure they're all shown
      const importantThresholds = [
        1, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200,
      ];

      // Display each important threshold (except the highest one which will be shown separately)
      for (let i = 0; i < importantThresholds.length - 1; i++) {
        const current = importantThresholds[i];
        const next = importantThresholds[i + 1];

        // Find the color for this range
        const rangeColor = colorRanges.find(
          (r) => r.threshold === current
        )?.color;

        if (rangeColor) {
          legendItems.push(
            `<div style="display:flex; align-items:center; margin-bottom:4px;">
              <div style="width:14px; height:14px; background-color:${rangeColor}; margin-right:5px; border:1px solid #fff;"></div>
              <span>${current} - ${next}</span>
            </div>`
          );
        }
      }

      // Add the highest range
      const highestThreshold =
        importantThresholds[importantThresholds.length - 1];
      const highestColor = colorRanges.find(
        (r) => r.threshold === highestThreshold
      )?.color;

      if (highestColor) {
        legendItems.push(
          `<div style="display:flex; align-items:center; margin-bottom:4px;">
            <div style="width:14px; height:14px; background-color:${highestColor}; margin-right:5px; border:1px solid #fff;"></div>
            <span>${highestThreshold} +</span>
          </div>`
        );
      }

      div.innerHTML += legendItems.join('');
      return div;
    };

    this.legendControl = legend;
    legend.addTo(map);
  }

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
}
