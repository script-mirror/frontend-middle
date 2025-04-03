import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
  ElementRef,
  ViewChild,
  OnDestroy,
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
import * as L from 'leaflet';
import { Map as LeafletMap, Control } from 'leaflet';
import {
  MapasService,
  Map as MapaData,
} from '../../../../services/ENA/mapas.service';
import { DadoProcessado } from '../group-filter-mapas/group-filter-mapas.component';

/**
 * Interface for GeoJSON feature properties
 */
interface GeoJSONProperties {
  name: string;
  id: string;
  type?: string;
  [key: string]: any;
}

/**
 * Interface for individual map configuration
 */
interface MapConfiguration {
  title: string;
  options: EChartsOption;
  mapType: string;
}

/**
 * Interface for rainfall map configuration
 */
interface RainfallMapConfig {
  id: string;
  name: string;
  measuringUnit: string;
  mapInstance?: LeafletMap;
  layers: (L.Layer | L.Control)[];
}

/**
 * Extended interface for SerieProcessada with additional properties
 */
interface SerieProcessadaExtended {
  nome: string;
  dados: DadoProcessado[];
  valuesById?: Record<string, number>;
  metadados?: any;
  mapType: string;
  unit?: string;
  measuringUnit: string;
}

/**
 * Extended interface for DadoProcessado with a valorAgrupamento property
 */
interface DadoProcessadoExtended extends DadoProcessado {
  valorAgrupamento: string;
}

/**
 * Component that displays geographical map visualizations of energy data
 * Uses ECharts for rendering the geographical maps
 * Uses Leaflet for rainfall maps with GeoJSON data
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
export class MapasGeograficosComponent
  implements OnChanges, AfterViewInit, OnDestroy
{
  /**
   * Input data for generating the geographical map visualizations
   * Receives processed series data from parent component
   */
  @Input() dadosGrafico: SerieProcessadaExtended[] = [];

  /**
   * Optional input for custom GeoJSON data for drawing basins, sub-basins, and submarkets
   */
  @Input() geoJSON: any = null;

  /**
   * Input for map ID that can be used to request specific map data from backend
   */
  @Input() mapId: string = '';

  /**
   * Array of map configurations for multiple maps display
   */
  mapConfigurations: MapConfiguration[] = [];

  /**
   * Array of rainfall map configurations
   */
  rainfallMapConfigs: RainfallMapConfig[] = [];

  /**
   * Loading state indicator
   */
  isLoading = false;

  /**
   * Flag to check if rainfall data is available
   */
  hasRainfallData = false;

  /**
   * Cached GeoJSON data for different map types
   */
  private geoJSONData: {
    subbacias?: any;
    bacias?: any;
  } = {};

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
  constructor(private http: HttpClient, private mapasService: MapasService) {}

  /**
   * Handles input changes and updates the map visualization
   */
  ngOnChanges(changes: SimpleChanges) {
    console.log('MapasGeograficosComponent: Data changes detected');

    // Priority: mapId first, then process existing data if available
    if (changes['mapId'] && this.mapId) {
      console.log(`Loading map data for ID: ${this.mapId}`);
      this.loadMapDataById(this.mapId);
    } else if (changes['dadosGrafico'] && this.dadosGrafico?.length > 0) {
      console.log(
        'Processing provided data:',
        this.dadosGrafico.length,
        'items'
      );
      this.processExistingData();
    }
  }

  /**
   * Handle the component after view initialization
   */
  ngAfterViewInit(): void {
    console.log('ngAfterViewInit called');

    if (this.mapId) {
      // If mapId is provided, load data from backend
      console.log(`mapId provided: ${this.mapId}, loading data`);
      setTimeout(() => this.loadMapDataById(this.mapId), 100);
    } else if (this.dadosGrafico && this.dadosGrafico.length > 0) {
      // Otherwise process any existing data
      console.log('dadosGrafico provided, processing data');
      setTimeout(() => this.processExistingData(), 100);
    } else {
      console.log('No data provided in ngAfterViewInit');
    }

    // Add a fallback checker for map elements
    setTimeout(() => this.checkMapElements(), 1000);
  }

  /**
   * Check if map elements exist in the DOM
   */
  private checkMapElements(): void {
    if (this.hasRainfallData && this.rainfallMapConfigs.length > 0) {
      console.log('Checking if map elements exist in DOM');

      let allElementsExist = true;
      this.rainfallMapConfigs.forEach((config) => {
        const mapElementId = `leaflet-map-${config.id}`;
        const mapElement = document.getElementById(mapElementId);

        if (!mapElement) {
          console.error(`Element with ID ${mapElementId} not found in DOM`);
          allElementsExist = false;
        } else {
          console.log(`Element with ID ${mapElementId} exists in DOM`);
        }
      });

      if (!allElementsExist) {
        console.log('Some map elements are missing, trying again...');
        // Force DOM update and try again
        setTimeout(() => this.initializeRainfallMaps(), 500);
      }
    }
  }

  /**
   * Cleanup when component is destroyed
   */
  ngOnDestroy(): void {
    // Destroy all Leaflet map instances
    this.rainfallMapConfigs.forEach((config) => {
      if (config.mapInstance) {
        config.mapInstance.remove();
      }
    });
    this.rainfallMapConfigs = [];
  }

  /**
   * Load map data by ID using the existing service pattern
   */
  private loadMapDataById(mapId: string): void {
    this.isLoading = true;
    console.log(`Requesting map data for ID: ${mapId}`);

    this.mapasService.getSelectedMapValues(mapId).subscribe(
      (mapData: MapaData) => {
        console.log('Map data received:', mapData);

        // Run detailed structure analysis to help debug
        this.analyzeMapDataStructure(mapData);

        // Create a synthetic SerieProcessadaExtended object to use with rendering logic
        const serieProcessada: SerieProcessadaExtended = {
          nome: mapData.mapName,
          mapType: mapData.mapType.toLowerCase(), // Ensure lowercase for consistent comparison
          measuringUnit: mapData.measuringUnit || 'mm',
          dados: this.extractDadosFromMap(mapData),
        };

        // Check if this is rainfall data
        this.hasRainfallData =
          serieProcessada.mapType === 'chuva' ||
          serieProcessada.nome.toLowerCase().includes('chuva') ||
          serieProcessada.nome.toLowerCase().includes('precip');

        console.log(
          `Data identified as ${
            this.hasRainfallData ? 'rainfall' : 'standard'
          } data`
        );
        console.log(
          `Extracted ${serieProcessada.dados.length} data points from map`
        );

        // Update dadosGrafico to trigger rendering
        this.dadosGrafico = [serieProcessada];

        // Give the DOM time to update with the new hasRainfallData value
        setTimeout(() => {
          // Now process the data after DOM has had time to update
          this.processExistingData();
          this.isLoading = false;
        }, 100);
      },
      (error: any) => {
        console.error('Error loading map data:', error);
        this.isLoading = false;
      }
    );
  }

  /**
   * Extract structured data from Map object
   */
  private extractDadosFromMap(mapData: MapaData): DadoProcessadoExtended[] {
    const dados: DadoProcessadoExtended[] = [];

    console.log('Extracting data from map:', mapData.mapName);
    console.log('Map data content items:', mapData.data?.length || 0);

    if (!mapData.data || mapData.data.length === 0) {
      console.warn('No data to extract from map');
      return dados;
    }

    // For each data item in the map
    mapData.data?.forEach((dataContent, index) => {
      console.log(
        `Processing data content #${index}, agrupamento: ${dataContent.agrupamento}`
      );

      if (!dataContent.valoresMapa || dataContent.valoresMapa.length === 0) {
        console.warn(`Data content #${index} has no valoresMapa or it's empty`);
        return;
      }

      console.log(`ValoresMapa entries:`, dataContent.valoresMapa.length);

      // Group by date to get the latest data for each location
      const byDate = new Map<string, Map<string, number>>();

      dataContent.valoresMapa.forEach((valorMapa) => {
        if (!valorMapa.dataReferente) {
          console.warn('valorMapa missing dataReferente:', valorMapa);
          return;
        }

        if (!valorMapa.valorAgrupamento) {
          console.warn('valorMapa missing valorAgrupamento:', valorMapa);
          return;
        }

        try {
          const dateStr = new Date(valorMapa.dataReferente)
            .toISOString()
            .split('T')[0];

          if (!byDate.has(dateStr)) {
            byDate.set(dateStr, new Map<string, number>());
          }

          const locationValues = byDate.get(dateStr)!;
          locationValues.set(valorMapa.valorAgrupamento, valorMapa.valor);
        } catch (error) {
          console.error('Error processing valorMapa:', error, valorMapa);
        }
      });

      // Sort dates to get the latest data
      const sortedDates = Array.from(byDate.keys()).sort(
        (a, b) => new Date(b).getTime() - new Date(a).getTime()
      );

      console.log('Available dates:', sortedDates);

      // For the most recent date, create data points
      if (sortedDates.length > 0) {
        const latestDate = sortedDates[0];
        console.log(`Using latest date: ${latestDate}`);

        const locationValues = byDate.get(latestDate)!;
        console.log(
          `Found ${locationValues.size} unique locations for latest date`
        );

        // For each location, create a data point
        locationValues.forEach((value, location) => {
          // Skip missing or invalid locations
          if (!location) {
            console.warn('Skipping entry with missing location');
            return;
          }

          dados.push({
            data: latestDate,
            valor: value || 0, // Ensure we don't have null values
            valorAgrupamento: location,
          });
        });
      } else {
        console.warn(
          'No dates found for data content:',
          dataContent.agrupamento
        );
      }
    });

    console.log(`Extracted ${dados.length} data points from map`);

    // Log a sample of the extracted data
    if (dados.length > 0) {
      const sample = dados.slice(0, 5);
      console.log('Sample extracted data:', JSON.stringify(sample));
    }

    return dados;
  }

  /**
   * Process existing data provided through input
   */
  private processExistingData(): void {
    console.log('Processing existing data:', this.dadosGrafico.length, 'items');

    // Determine what type of data we have and create appropriate maps
    const rainfallSeries = this.dadosGrafico.filter(
      (serie) =>
        (serie.mapType && serie.mapType.toLowerCase() === 'chuva') ||
        (serie.nome &&
          (serie.nome.toLowerCase().includes('chuva') ||
            serie.nome.toLowerCase().includes('precip')))
    );

    // Important: Set component property directly
    this.hasRainfallData = rainfallSeries.length > 0;
    console.log(
      `hasRainfallData set to: ${this.hasRainfallData} with ${rainfallSeries.length} series`
    );

    if (this.hasRainfallData) {
      console.log('Rainfall data found:', rainfallSeries.length, 'series');
      console.log('Sample rainfall series name:', rainfallSeries[0]?.nome);

      // Create rainfall map configs
      this.rainfallMapConfigs = rainfallSeries.map((serie) => ({
        id: this.generateUniqueId(),
        name: serie.nome,
        measuringUnit: serie.measuringUnit || 'mm',
        layers: [],
      }));

      console.log(
        'Created',
        this.rainfallMapConfigs.length,
        'map configs with IDs:',
        this.rainfallMapConfigs.map((config) => config.id).join(', ')
      );

      // Load GeoJSON data
      this.loadGeoJSONData('subbacias');
    } else {
      console.log('Setting up standard maps from input data');
      // Create standard map configurations
      this.createStandardMapConfigurations();
    }
  }

  /**
   * Load GeoJSON data using the existing service
   */
  private loadGeoJSONData(name: string): void {
    console.log(`Loading GeoJSON data for ${name}...`);

    this.mapasService.getGeoJSONData(name).subscribe(
      (data) => {
        console.log(`GeoJSON data for ${name} loaded successfully`);

        if (!data || !data.geoJson) {
          console.error(
            `GeoJSON data for ${name} is null or missing geoJson property`
          );

          // Try fallback if primary data is missing
          if (name === 'subbacias') {
            console.log('Trying fallback to brazil-basins');
            this.loadGeoJSONData('brazil-basins');
          }
          return;
        }

        if (name === 'subbacias') {
          this.geoJSONData.subbacias = data.geoJson;

          // Log GeoJSON structure for debugging
          if (data.geoJson.features) {
            console.log(
              `Loaded ${data.geoJson.features.length} features for ${name}`
            );
            if (data.geoJson.features.length > 0) {
              const sampleFeature = data.geoJson.features[0];
              console.log(
                'Sample feature properties:',
                JSON.stringify(sampleFeature.properties)
              );
            }
          }
        } else if (name === 'brazil-basins') {
          this.geoJSONData.bacias = data.geoJson;

          // Log GeoJSON structure for debugging
          if (data.geoJson.features) {
            console.log(
              `Loaded ${data.geoJson.features.length} features for ${name}`
            );
            if (data.geoJson.features.length > 0) {
              const sampleFeature = data.geoJson.features[0];
              console.log(
                'Sample feature properties:',
                JSON.stringify(sampleFeature.properties)
              );
            }
          }
        }

        // Initialize maps after GeoJSON is loaded - with a delay to ensure DOM is ready
        console.log('Scheduling map initialization after GeoJSON load');
        setTimeout(() => {
          this.initializeRainfallMaps();
        }, 500); // Increased delay for more reliable DOM loading
      },
      (error: any) => {
        console.error(`Error loading ${name} GeoJSON:`, error);

        // Try to load bacias if subbacias fails
        if (name === 'subbacias') {
          console.log('Trying fallback to brazil-basins due to error');
          this.loadGeoJSONData('brazil-basins');
        } else {
          // Both subbacias and brazil-basins failed, create empty GeoJSON to avoid further errors
          console.warn(
            'All GeoJSON loading attempts failed, creating empty GeoJSON'
          );
          this.geoJSONData.bacias = {
            type: 'FeatureCollection',
            features: [],
          };

          // Still try to initialize maps with empty data
          setTimeout(() => {
            this.initializeRainfallMaps();
          }, 500);
        }
      }
    );
  }

  /**
   * Initialize Leaflet maps for rainfall data
   */
  private initializeRainfallMaps(): void {
    console.log('Initializing Leaflet maps for rainfall data');

    if (!this.hasRainfallData || this.rainfallMapConfigs.length === 0) {
      console.warn('No rainfall data available or configurations missing');
      return;
    }

    // Use a longer timeout to ensure the DOM is fully rendered
    setTimeout(() => {
      console.log(
        `Attempting to initialize ${this.rainfallMapConfigs.length} rainfall maps`
      );

      // For each rainfall map configuration, create a Leaflet map
      this.rainfallMapConfigs.forEach((config, index) => {
        // Get the container element for this map
        const mapElementId = `leaflet-map-${config.id}`;
        console.log(`Looking for map element with ID: ${mapElementId}`);

        // Find element in DOM
        const mapElement = document.getElementById(mapElementId);

        if (!mapElement) {
          console.error(
            'Map element not found for',
            config.name,
            'with ID',
            mapElementId,
            '- DOM may not be ready yet'
          );

          // Try again with a longer delay
          setTimeout(() => this.initializeSingleMap(config, mapElementId), 500);
          return;
        }

        this.initializeSingleMap(config, mapElementId);
      });
    }, 300); // Increased initial delay
  }

  /**
   * Initialize a single Leaflet map
   */
  private initializeSingleMap(
    config: RainfallMapConfig,
    mapElementId: string
  ): void {
    const mapElement = document.getElementById(mapElementId);

    if (!mapElement) {
      console.error(`Still cannot find map element with ID: ${mapElementId}`);
      return;
    }

    console.log(
      `Found element for ${config.name}, initializing Leaflet map now`
    );

    try {
      // Set dimensions
      mapElement.style.height = '300px';
      mapElement.style.width = '100%';

      // Create the map instance
      const leafletMap = L.map(mapElement, {
        center: [-15.77972, -47.92972], // Center on Brazil
        zoom: 4,
        minZoom: 3,
        maxZoom: 10,
      });

      leafletMap.invalidateSize();
      config.mapInstance = leafletMap;

      // Add base tile layer
      const osmLayer = L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          zIndex: 10,
        }
      ).addTo(leafletMap);

      config.layers.push(osmLayer);

      // Add rainfall data layer
      this.renderRainfallLayer(config);

      // Force map redraw after a delay
      setTimeout(() => {
        if (leafletMap) {
          leafletMap.invalidateSize();
        }
      }, 500);
    } catch (error) {
      console.error(`Error initializing map for ${config.name}:`, error);
    }
  }

  /**
   * Render rainfall data on a Leaflet map
   */
  private renderRainfallLayer(config: RainfallMapConfig): void {
    if (!config.mapInstance) {
      console.error('Cannot render rainfall layer - map instance is null');
      return;
    }

    // Get GeoJSON data
    const geoJsonToUse = this.geoJSONData.subbacias || this.geoJSONData.bacias;
    if (!geoJsonToUse) {
      console.error('Cannot render rainfall layer - no GeoJSON data available');
      return;
    }

    // Find the corresponding rainfall series
    const rainfallSeries = this.dadosGrafico.find(
      (serie) => serie.nome === config.name
    );
    if (!rainfallSeries) {
      console.error('Cannot find rainfall series for', config.name);
      return;
    }

    // Extract rainfall values from the series data
    const rainfallValues: Record<string, number> = {};

    rainfallSeries.dados.forEach((dado) => {
      // Check if dados has a valorAgrupamento property (from our extraction)
      const dadoExtended = dado as DadoProcessadoExtended;
      if (dadoExtended.valorAgrupamento) {
        rainfallValues[dadoExtended.valorAgrupamento] = dado.valor;
      }
    });

    // Create choropleth layer
    const rainfallLayer = L.geoJSON(geoJsonToUse, {
      style: (feature) => {
        if (!feature || !feature.properties) {
          return this.getDefaultStyle(0);
        }

        // Get feature ID
        const featureId = feature.properties.id || '';
        const value = this.findMatchingValue(
          feature.properties,
          rainfallValues
        );

        return this.getDefaultStyle(value);
      },
      onEachFeature: (feature, layer) => {
        if (!feature || !feature.properties) return;

        const featureId = feature.properties.id || '';
        const featureName = feature.properties.name || featureId;
        const value = this.findMatchingValue(
          feature.properties,
          rainfallValues
        );

        layer.bindPopup(`
          <strong>${featureName}</strong><br>
          ${config.name}: ${value.toFixed(2)} ${config.measuringUnit}
        `);
      },
    });

    // Add to map
    rainfallLayer.addTo(config.mapInstance);
    config.layers.push(rainfallLayer);

    // Add legend
    this.addRainfallLegend(config);

    // Fit bounds to the layer
    setTimeout(() => {
      if (rainfallLayer.getBounds && config.mapInstance) {
        try {
          const bounds = rainfallLayer.getBounds();
          if (bounds.isValid()) {
            config.mapInstance.fitBounds(bounds);
          } else {
            config.mapInstance.setView([-15.77972, -47.92972], 4);
          }
        } catch (e) {
          console.error('Error fitting bounds:', e);
          config.mapInstance.setView([-15.77972, -47.92972], 4);
        }
      }
    }, 300);
  }

  /**
   * Helper method to find matching value between GeoJSON feature properties and rainfall data
   */
  private findMatchingValue(
    properties: GeoJSONProperties,
    rainfallValues: Record<string, number>
  ): number {
    if (
      !properties ||
      !rainfallValues ||
      Object.keys(rainfallValues).length === 0
    ) {
      return 0;
    }

    // Properties to try matching in order of preference
    const propertiesToTry = [
      'id',
      'ID',
      'code',
      'CODE',
      'cod',
      'COD',
      'name',
      'NAME',
      'nome',
      'NOME',
      'subbacia',
      'SUBBACIA',
      'bacia',
      'BACIA',
      'região',
      'REGIÃO',
      'regiao',
      'REGIAO',
      'uf',
      'UF',
      'state',
      'STATE',
    ];

    // For debugging
    const propertyValues: Record<string, any> = {};
    propertiesToTry.forEach((prop) => {
      if (properties[prop] !== undefined) {
        propertyValues[prop] = properties[prop];
      }
    });

    console.log(
      'Trying to match feature with properties:',
      JSON.stringify(propertyValues)
    );

    // Log available rainfall keys for comparison
    const rainfallKeysSample = Object.keys(rainfallValues).slice(0, 5);
    console.log('Sample rainfall keys to match against:', rainfallKeysSample);

    // Strategy 1: Direct property match
    for (const prop of propertiesToTry) {
      if (
        properties[prop] !== undefined &&
        rainfallValues[properties[prop]] !== undefined
      ) {
        console.log(`Direct match found for ${prop}=${properties[prop]}`);
        return rainfallValues[properties[prop]];
      }
    }

    // Strategy 2: Case-insensitive match
    for (const prop of propertiesToTry) {
      if (properties[prop] !== undefined) {
        const featureIdStr = String(properties[prop]).toLowerCase();
        const valueKey = Object.keys(rainfallValues).find(
          (key) => key.toLowerCase() === featureIdStr
        );

        if (valueKey) {
          console.log(
            `Case-insensitive match found for ${prop}=${properties[prop]} with key ${valueKey}`
          );
          return rainfallValues[valueKey];
        }
      }
    }

    // Strategy 3: Partial match checking if one contains the other
    for (const prop of propertiesToTry) {
      if (properties[prop] !== undefined) {
        const featureIdStr = String(properties[prop]).toLowerCase();

        // Try to find a key that contains this property or vice versa
        for (const key of Object.keys(rainfallValues)) {
          const keyLower = key.toLowerCase();
          if (
            keyLower.includes(featureIdStr) ||
            featureIdStr.includes(keyLower)
          ) {
            console.log(
              `Partial match found: "${featureIdStr}" matches with "${keyLower}"`
            );
            return rainfallValues[key];
          }
        }
      }
    }

    // Strategy 4: Normalized string comparison (remove accents, spaces, special chars)
    for (const prop of propertiesToTry) {
      if (properties[prop] !== undefined) {
        const normalizedFeatureId = this.normalizeString(
          String(properties[prop])
        );

        for (const key of Object.keys(rainfallValues)) {
          const normalizedKey = this.normalizeString(key);

          if (normalizedKey === normalizedFeatureId) {
            console.log(
              `Normalized match found: "${properties[prop]}" matches with "${key}"`
            );
            return rainfallValues[key];
          }
        }
      }
    }

    // Strategy 5: Try word-by-word partial matching
    for (const prop of propertiesToTry) {
      if (properties[prop] !== undefined) {
        const featureWords = String(properties[prop])
          .toLowerCase()
          .split(/\s+|[-_]/)
          .filter((word) => word.length > 2); // Only words with more than 2 characters

        if (featureWords.length === 0) continue;

        // Look for rainfall keys that contain any of these words
        for (const key of Object.keys(rainfallValues)) {
          const keyWords = key
            .toLowerCase()
            .split(/\s+|[-_]/)
            .filter((word) => word.length > 2);

          // Check for common words
          const commonWords = featureWords.filter((word) =>
            keyWords.some(
              (keyWord) => keyWord.includes(word) || word.includes(keyWord)
            )
          );

          if (commonWords.length > 0) {
            console.log(
              `Word match found: "${
                properties[prop]
              }" matches with "${key}" on words: ${commonWords.join(', ')}`
            );
            return rainfallValues[key];
          }
        }
      }
    }

    // Strategy 6: Look for numeric parts that match
    for (const prop of propertiesToTry) {
      if (properties[prop] !== undefined) {
        // Extract numeric parts from feature property
        const featureNumericPart = String(properties[prop]).match(/\d+/);
        if (featureNumericPart) {
          for (const key of Object.keys(rainfallValues)) {
            const keyNumericPart = key.match(/\d+/);
            if (keyNumericPart && keyNumericPart[0] === featureNumericPart[0]) {
              console.log(
                `Numeric match found: "${properties[prop]}" matches with "${key}" on number: ${featureNumericPart[0]}`
              );
              return rainfallValues[key];
            }
          }
        }
      }
    }

    // If no match found, log the properties we tried to match
    console.log(
      `No match found for feature with properties:`,
      JSON.stringify(propertyValues)
    );
    return 0;
  }

  /**
   * Get default style for choropleth map
   */
  private getDefaultStyle(value: number): L.PathOptions {
    return {
      fillColor: this.getRainfallColor(value),
      weight: 1,
      opacity: 1,
      color: 'white',
      fillOpacity: 0.7,
    };
  }

  /**
   * Add legend to rainfall map
   */
  private addRainfallLegend(config: RainfallMapConfig): void {
    if (!config.mapInstance) return;

    const legend = new L.Control({ position: 'bottomright' });

    legend.onAdd = () => {
      const div = L.DomUtil.create('div', 'info legend');
      const grades = [0, 5, 10, 25, 50, 75, 100, 150, 200];

      div.style.backgroundColor = 'white';
      div.style.padding = '6px';
      div.style.borderRadius = '4px';

      div.innerHTML += `<h4>${config.name} (${config.measuringUnit})</h4>`;

      // Loop through intervals and generate a color square with label for each
      for (let i = 0; i < grades.length; i++) {
        const from = grades[i];
        const to = grades[i + 1];

        div.innerHTML +=
          '<i style="background:' +
          this.getRainfallColor(from + 1) +
          '; width: 18px; height: 18px; float: left; margin-right: 8px; opacity: 0.7"></i> ' +
          from +
          (to ? '&ndash;' + to : '+') +
          '<br>';
      }

      return div;
    };

    legend.addTo(config.mapInstance);
    config.layers.push(legend);
  }

  /**
   * Creates configurations for standard maps using ECharts
   */
  private createStandardMapConfigurations() {
    if (!this.dadosGrafico || this.dadosGrafico.length === 0) {
      this.mapConfigurations = [];
      this.isLoading = false;
      return;
    }

    this.isLoading = true;

    // Group data by map type, excluding rainfall data
    const mapTypeGroups = this.groupByMapType();
    delete mapTypeGroups['chuva']; // Remove rainfall type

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

    setTimeout(() => {
      this.isLoading = false;
    }, 300);
  }

  /**
   * Groups data by map type
   */
  private groupByMapType(): Record<string, SerieProcessadaExtended[]> {
    const groups: Record<string, SerieProcessadaExtended[]> = {};

    this.dadosGrafico.forEach((serie) => {
      const mapType = serie.mapType || this.guessMapTypeFromName(serie.nome);
      if (!groups[mapType]) {
        groups[mapType] = [];
      }
      groups[mapType].push(serie);
    });

    return groups;
  }

  /**
   * Try to guess map type from series name
   */
  private guessMapTypeFromName(name: string): string {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('chuva') || lowerName.includes('precip'))
      return 'chuva';
    if (lowerName.includes('vazao')) return 'vazao';
    if (lowerName.includes('ena')) return 'ena';
    return 'default';
  }

  /**
   * Creates chart options for a specific map type
   */
  private createMapOptions(
    mapType: string,
    data: SerieProcessadaExtended[]
  ): EChartsOption {
    // Process data for geographical visualization
    const mapData = this.transformDataForMap(data);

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
          map: 'brazil',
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
   * Transforms data for map visualization
   */
  private transformDataForMap(data: SerieProcessadaExtended[]): any[] {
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

        // Get region name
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
   * Maps series names to standardized region names
   */
  private mapRegionName(serieName: string): string {
    const regions: Record<string, string> = {
      SIN: 'Sistema Interligado Nacional',
      SE: 'Sudeste',
      S: 'Sul',
      NE: 'Nordeste',
      N: 'Norte',
    };

    // Try to match with known regions
    for (const [code, name] of Object.entries(regions)) {
      if (serieName.includes(code) || serieName.includes(name)) {
        return name;
      }
    }

    return serieName;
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
   * Get color for rainfall value
   */
  private getRainfallColor(value: number): string {
    // Rainfall color scale (blue to red)
    if (value > 200) return '#a50026';
    if (value > 150) return '#d73027';
    if (value > 100) return '#f46d43';
    if (value > 75) return '#fdae61';
    if (value > 50) return '#fee090';
    if (value > 25) return '#e0f3f8';
    if (value > 10) return '#abd9e9';
    if (value > 5) return '#74add1';
    return '#4575b4';
  }

  /**
   * Gets minimum value across all data for the color scale
   */
  private getMinValue(data: SerieProcessadaExtended[]): number {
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
  private getMaxValue(data: SerieProcessadaExtended[]): number {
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
   * Generate a unique ID for map elements
   */
  private generateUniqueId(): string {
    return 'map_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Normalize a string by removing accents, special characters, and converting to lowercase
   */
  private normalizeString(str: string): string {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^a-z0-9]/g, ''); // Remove non-alphanumeric
  }

  /**
   * Analyze the map data to help identify issues with data structure
   */
  private analyzeMapDataStructure(mapData: MapaData): void {
    console.log('========================');
    console.log('Map Data Structure Analysis');
    console.log('========================');
    console.log('Map Name:', mapData.mapName);
    console.log('Map Type:', mapData.mapType);
    console.log('Measuring Unit:', mapData.measuringUnit);

    // Check for data array
    if (!mapData.data || mapData.data.length === 0) {
      console.error('No data array found in map data or it is empty!');
      return;
    }

    console.log('Data items count:', mapData.data.length);

    // Analyze first data item
    const firstDataItem = mapData.data[0];
    console.log('First data item:');
    console.log('- Agrupamento:', firstDataItem.agrupamento);

    // Check valoresMapa
    if (!firstDataItem.valoresMapa || firstDataItem.valoresMapa.length === 0) {
      console.error('No valoresMapa found in first data item or it is empty!');
      return;
    }

    console.log('- ValoresMapa count:', firstDataItem.valoresMapa.length);

    // Analyze valoresMapa items
    const firstValorMapa = firstDataItem.valoresMapa[0];
    console.log('First valor mapa item:');
    console.log('- valorAgrupamento:', firstValorMapa.valorAgrupamento);
    console.log('- valor:', firstValorMapa.valor);
    console.log('- dataReferente:', firstValorMapa.dataReferente);

    // Count non-zero values
    let nonZeroCount = 0;
    let totalValues = 0;

    mapData.data.forEach((dataItem) => {
      if (dataItem.valoresMapa) {
        totalValues += dataItem.valoresMapa.length;
        dataItem.valoresMapa.forEach((valorMapa) => {
          if (valorMapa.valor !== 0 && valorMapa.valor !== null) {
            nonZeroCount++;
          }
        });
      }
    });

    console.log(`Total valores mapa: ${totalValues}`);
    console.log(
      `Non-zero values: ${nonZeroCount} (${(
        (nonZeroCount / totalValues) *
        100
      ).toFixed(2)}%)`
    );

    // Check for unique agrupamentos
    const agrupamentos = new Set<string>();
    mapData.data.forEach((dataItem) => {
      if (dataItem.agrupamento) {
        agrupamentos.add(dataItem.agrupamento);
      }
    });

    console.log('Unique agrupamentos:', Array.from(agrupamentos));

    // Check for unique valorAgrupamentos
    const valorAgrupamentos = new Set<string>();
    mapData.data.forEach((dataItem) => {
      if (dataItem.valoresMapa) {
        dataItem.valoresMapa.forEach((valorMapa) => {
          if (valorMapa.valorAgrupamento) {
            valorAgrupamentos.add(valorMapa.valorAgrupamento);
          }
        });
      }
    });

    console.log('Unique valorAgrupamentos count:', valorAgrupamentos.size);
    if (valorAgrupamentos.size <= 20) {
      console.log(
        'All unique valorAgrupamentos:',
        Array.from(valorAgrupamentos)
      );
    } else {
      console.log(
        'Sample valorAgrupamentos (20):',
        Array.from(valorAgrupamentos).slice(0, 20)
      );
    }

    console.log('========================');
  }
}
