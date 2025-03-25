import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  NgxEchartsDirective,
  provideEcharts,
  NgxEchartsModule,
} from 'ngx-echarts';
import { EChartsOption } from 'echarts';
import { MaterialModule } from '../../../../modules/material.module';
import { SerieProcessada } from '../group-filter-mapas/group-filter-mapas.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { HttpClient } from '@angular/common/http';

/**
 * Interface for individual map configuration
 */
interface MapConfiguration {
  title: string;
  options: EChartsOption;
  mapType: string;
}

/**
 * Interface for GeoJSON feature properties
 */
interface GeoJSONProperties {
  name: string;
  id: string;
  type: string;
  [key: string]: any;
}

/**
 * Component that displays geographical map visualizations of energy data
 * Uses ECharts for rendering the geographical maps
 * Displays multiple maps in an accordion layout
 */
@Component({
  selector: 'app-mapas-geograficos',
  standalone: true,
  imports: [
    CommonModule,
    NgxEchartsDirective,
    NgxEchartsModule,
    MaterialModule,
    MatExpansionModule,
  ],
  templateUrl: './mapas-geograficos.component.html',
  styleUrl: './mapas-geograficos.component.css',
  providers: [provideEcharts()],
})
export class MapasGeograficosComponent implements OnChanges, AfterViewInit {
  /**
   * Input data for generating the geographical map visualizations
   * Receives processed series data from parent component
   */
  @Input() dadosGrafico: SerieProcessada[] = [];

  /**
   * Optional input for custom GeoJSON data for drawing basins, sub-basins, and submarkets
   */
  @Input() geoJSON: any = null;

  /**
   * Array of map configurations for multiple maps display
   */
  mapConfigurations: MapConfiguration[] = [];

  /**
   * Loading state indicator
   */
  isLoading = false;

  /**
   * Configuration options for the ECharts map
   */
  chartOptions: EChartsOption = {};

  /**
   * Predetermined color palette for consistent visualization
   */
  private readonly colors = [
    '#5470C6',
    '#91CC75',
    '#EE6666',
    '#73C0DE',
    '#3BA272',
    '#FC8452',
    '#9A60B4',
    '#EA7CCC',
  ];

  /**
   * Map of Brazilian regions for geographic visualization
   */
  private readonly brazilRegions = {
    SIN: 'Sistema Interligado Nacional',
    SE: 'Sudeste',
    S: 'Sul',
    NE: 'Nordeste',
    N: 'Norte',
  };

  /**
   * Map of basin/subbasin types to user-friendly names
   */
  private readonly basinTypes = {
    basin: 'Basin',
    subbasin: 'Sub-basin',
    submarket: 'Submarket',
  };

  /**
   * Constructor with HTTP client for fetching GeoJSON if needed
   */
  constructor(private http: HttpClient) {}

  /**
   * Handles input changes and updates the map visualization
   */
  ngOnChanges(changes: SimpleChanges) {
    console.log(
      'MapasGeograficosComponent: Data received',
      this.dadosGrafico?.length || 0,
      'items'
    );

    if (changes['dadosGrafico'] || changes['geoJSON']) {
      this.createMapConfigurations();
    }
  }

  /**
   * Handle the component after view initialization
   */
  ngAfterViewInit(): void {
    // If we already have data when the view initializes, create the maps
    if (this.dadosGrafico && this.dadosGrafico.length > 0) {
      setTimeout(() => {
        this.createMapConfigurations();
      }, 0);
    }
  }

  /**
   * Creates configurations for multiple maps
   */
  private createMapConfigurations() {
    if (!this.dadosGrafico || this.dadosGrafico.length === 0) {
      this.mapConfigurations = [];
      this.isLoading = false;
      console.log('MapasGeograficosComponent: No data available for maps');
      return;
    }

    this.isLoading = true;
    console.log('MapasGeograficosComponent: Creating map configurations');

    // Register GeoJSON for maps if provided
    if (this.geoJSON) {
      this.registerGeoJSONMaps();
      console.log('MapasGeograficosComponent: GeoJSON data registered');
    } else {
      console.log('MapasGeograficosComponent: No GeoJSON data available');
    }

    // Group data by map type
    const mapTypeGroups = this.groupByMapType();
    console.log(
      'MapasGeograficosComponent: Map types found:',
      Object.keys(mapTypeGroups)
    );

    // Create configurations for each map type
    this.mapConfigurations = Object.entries(mapTypeGroups).map(
      ([mapType, data]) => {
        return {
          title: this.getMapTypeTitle(mapType),
          mapType: mapType,
          options: this.createMapOptions(mapType, data),
        };
      }
    );

    console.log(
      'MapasGeograficosComponent: Created',
      this.mapConfigurations.length,
      'map configurations'
    );

    // Use setTimeout to ensure the loading state is visible and DOM has time to update
    setTimeout(() => {
      this.isLoading = false;
    }, 300);
  }

  /**
   * Registers GeoJSON data with ECharts
   */
  private registerGeoJSONMaps() {
    try {
      // Access echarts through the NgxEchartsModule
      // This is safer than using require()
      if (this.geoJSON && (window as any).echarts) {
        const echarts = (window as any).echarts;
        // Register the GeoJSON data with echarts
        echarts.registerMap('subbacias', this.geoJSON);
      } else {
        console.warn('ECharts not available or GeoJSON data missing');
      }
    } catch (error) {
      console.error('Error registering GeoJSON maps:', error);
    }
  }

  /**
   * Creates chart options for a specific map type
   */
  private createMapOptions(
    mapType: string,
    data: SerieProcessada[]
  ): EChartsOption {
    // Process data for geographical visualization
    const mapData = this.transformDataForMap(data);

    // Determine if using GeoJSON or default map
    const mapToUse = this.geoJSON ? 'subbacias' : 'brazil';

    return {
      title: {
        text: this.getMapTypeTitle(mapType),
        left: 'center',
        textStyle: {
          color: '#FFFFFF',
        },
      },
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          const value = params.value || 0;
          const unit = this.getUnit(mapType);
          return `${params.name}: ${value.toFixed(2)} ${unit}`;
        },
      },
      visualMap: {
        type: 'continuous',
        min: this.getMinValue(data),
        max: this.getMaxValue(data),
        inRange: {
          color: [
            '#313695',
            '#4575b4',
            '#74add1',
            '#abd9e9',
            '#e0f3f8',
            '#ffffbf',
            '#fee090',
            '#fdae61',
            '#f46d43',
            '#d73027',
            '#a50026',
          ],
        },
        text: ['Alto', 'Baixo'],
        calculable: true,
        textStyle: {
          color: '#FFFFFF',
        },
      },
      series: [
        {
          name: this.getMapTypeTitle(mapType),
          type: 'map',
          map: mapToUse,
          selectedMode: 'single',
          roam: true,
          label: {
            show: true,
            color: '#FFFFFF',
          },
          emphasis: {
            label: {
              show: true,
              color: '#FFFFFF',
            },
            itemStyle: {
              areaColor: '#0066ff',
            },
          },
          data: mapData,
        },
      ],
    };
  }

  /**
   * Groups data by map type (ena, chuva, vazao, etc.)
   */
  private groupByMapType(): Record<string, SerieProcessada[]> {
    const groups: Record<string, SerieProcessada[]> = {};

    this.dadosGrafico.forEach((serie) => {
      if (!groups[serie.mapType]) {
        groups[serie.mapType] = [];
      }
      groups[serie.mapType].push(serie);
    });

    return groups;
  }

  /**
   * Transforms processed data into a format suitable for map visualization
   */
  private transformDataForMap(data: SerieProcessada[]): any[] {
    const mapData: any[] = [];

    // Use the most recent data point for each series
    data.forEach((serie) => {
      if (serie.dados.length > 0) {
        // Find latest data point
        const latestData = serie.dados.reduce((latest, current) => {
          return new Date(current.data) > new Date(latest.data)
            ? current
            : latest;
        }, serie.dados[0]);

        // Map the series name to a region if it matches
        const region = this.mapRegionName(serie.nome);

        mapData.push({
          name: region,
          value: latestData.valor,
        });
      }
    });

    return mapData;
  }

  /**
   * Maps series names to standardized region names for the map
   */
  private mapRegionName(serieName: string): string {
    // Try to match with known regions
    for (const [code, name] of Object.entries(this.brazilRegions)) {
      if (serieName.includes(code) || serieName.includes(name)) {
        return name;
      }
    }

    // Return original if no match found
    return serieName;
  }

  /**
   * Gets user-friendly title for a map type
   */
  private getMapTypeTitle(mapType: string): string {
    const titles: Record<string, string> = {
      chuva: 'Precipitação',
      vazao: 'Vazão',
      ena: 'ENA',
    };

    return (
      titles[mapType] || mapType.charAt(0).toUpperCase() + mapType.slice(1)
    );
  }

  /**
   * Gets the appropriate unit for the map type
   */
  private getUnit(mapType: string): string {
    const units: Record<string, string> = {
      chuva: 'mm',
      vazao: 'm³/s',
      ena: 'MWmed',
    };

    return units[mapType] || '';
  }

  /**
   * Gets minimum value across all data for the color scale
   */
  private getMinValue(data: SerieProcessada[]): number {
    let min = Infinity;

    data.forEach((serie) => {
      serie.dados.forEach((dado) => {
        if (dado.valor < min) {
          min = dado.valor;
        }
      });
    });

    return min === Infinity ? 0 : min;
  }

  /**
   * Gets maximum value across all data for the color scale
   */
  private getMaxValue(data: SerieProcessada[]): number {
    let max = -Infinity;

    data.forEach((serie) => {
      serie.dados.forEach((dado) => {
        if (dado.valor > max) {
          max = dado.valor;
        }
      });
    });

    return max === -Infinity ? 100 : max;
  }

  /**
   * Returns empty chart options when no data is available
   */
  private getEmptyMapOptions(): EChartsOption {
    return {
      title: {
        text: 'Nenhum dado disponível para visualização',
        left: 'center',
        textStyle: {
          color: '#FFFFFF',
        },
      },
    };
  }
}
