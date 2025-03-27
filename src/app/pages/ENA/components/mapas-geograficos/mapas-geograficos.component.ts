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
import { MapasService } from '../../../../services/ENA/mapas.service';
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
 * Extended interface for DadoProcessado to include metadata fields
 */
interface DadoProcessadoExtended extends DadoProcessado {
  // Metadata fields that might be present
  valorAgrupamento?: string;
  region?: string;
  id?: string;
  name?: string;
  local?: string;
  valor: number; // Add the valor property that exists in DadoProcessado
  data: string; // Add the data property that exists in DadoProcessado
  metadados?: {
    valorAgrupamento?: string;
    region?: string;
    id?: string;
    name?: string;
    local?: string;
    [key: string]: any;
  };
}

/**
 * Extended interface for SerieProcessada with metadata
 */
interface SerieProcessadaExtended extends Omit<SerieProcessada, 'dados'> {
  dados: DadoProcessadoExtended[];
  metadados?: any;
  data?: any[]; // Add data property to hold raw data array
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
export class MapasGeograficosComponent implements OnChanges, AfterViewInit, OnDestroy {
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
    console.log(
      'MapasGeograficosComponent: Data received',
      this.dadosGrafico?.length || 0,
      'items'
    );

    if (changes['dadosGrafico'] || changes['geoJSON']) {
      // First detect rainfall data
      this.checkForRainfallData();
      
      // Then create standard map configurations for non-rainfall data
      this.createStandardMapConfigurations();
      
      // Load GeoJSON data if rainfall data is available
      if (this.hasRainfallData) {
        this.loadGeoJSON();
      }
    }
  }

  /**
   * Handle the component after view initialization
   */
  ngAfterViewInit(): void {
    // If we already have data when the view initializes, process it
    if (this.dadosGrafico && this.dadosGrafico.length > 0) {
      setTimeout(() => {
        this.checkForRainfallData();
        this.createStandardMapConfigurations();
        if (this.hasRainfallData) {
          this.loadGeoJSON();
        }
      }, 0);
    }
  }
  
  /**
   * Cleanup when component is destroyed
   */
  ngOnDestroy(): void {
    // Destroy all Leaflet map instances
    this.rainfallMapConfigs.forEach(config => {
      if (config.mapInstance) {
        config.mapInstance.remove();
      }
    });
    this.rainfallMapConfigs = [];
  }
  
  /**
   * Load GeoJSON data from API service
   */
  private async loadGeoJSON() {
    try {
      console.log('Loading GeoJSON data for maps...');
      
      // Load subbacias GeoJSON
      this.mapasService.getGeoJSONData('subbacias').subscribe(
        (subbaciasData) => {
          this.geoJSONData.subbacias = subbaciasData.geoJson;
          console.log('Subbacias GeoJSON loaded successfully');
          this.inspectGeoJSON(this.geoJSONData.subbacias);
          this.updateRainfallMapsWithGeoJSON();
        },
        (error) => {
          console.error('Error loading subbacias GeoJSON:', error);
          // Try to load brazil-basins even if subbacias fails
          if (!this.geoJSONData.bacias) {
            this.loadBrazilBasinsGeoJSON();
          }
        }
      );
      
      this.loadBrazilBasinsGeoJSON();
    } catch (error) {
      console.error('Error in loadGeoJSON:', error);
    }
  }
  
  /**
   * Load Brazil basins GeoJSON data
   */
  private loadBrazilBasinsGeoJSON() {
    this.mapasService.getGeoJSONData('brazil-basins').subscribe(
      (bacinsData) => {
        this.geoJSONData.bacias = bacinsData.geoJson;
        console.log('Bacias GeoJSON loaded successfully');
        this.inspectGeoJSON(this.geoJSONData.bacias);
        this.updateRainfallMapsWithGeoJSON();
      },
      (error) => {
        console.error('Error loading brazil-basins GeoJSON:', error);
      }
    );
  }

  /**
   * Update rainfall maps after GeoJSON data is loaded
   */
  private updateRainfallMapsWithGeoJSON() {
    // Only proceed if we have at least one GeoJSON dataset loaded
    if (!this.geoJSONData.subbacias && !this.geoJSONData.bacias) {
      console.warn('No GeoJSON datasets have been loaded yet');
      return;
    }
    
    console.log('Updating rainfall maps with GeoJSON data');
    
    // Initialize maps if they haven't been created yet
    if (!this.rainfallMapConfigs || this.rainfallMapConfigs.length === 0) {
      console.warn('No rainfall map configurations available');
      this.checkForRainfallData(); // Try to recreate configurations
      if (this.rainfallMapConfigs.length === 0) {
        return;
      }
    }
    
    if (this.rainfallMapConfigs.some(config => !config.mapInstance)) {
      console.log('Initializing rainfall maps');
      this.initializeRainfallMaps();
    } else {
      console.log('Updating existing rainfall maps with GeoJSON data');
      // Update the existing maps with the GeoJSON data
      this.rainfallMapConfigs.forEach(config => {
        this.renderRainfallLayer(config);
      });
    }
  }
  
  /**
   * Render the rainfall data on a specific Leaflet map
   */
  private renderRainfallLayer(config: RainfallMapConfig): void {
    if (!config.mapInstance) {
      console.error('Cannot render rainfall layer - map instance is null');
      return;
    }
    
    if (!this.geoJSONData.subbacias && !this.geoJSONData.bacias) {
      console.error('Cannot render rainfall layer - no GeoJSON data available');
      return;
    }
    
    console.log(`Rendering rainfall layer for "${config.name}"`);
    
    // Clear existing layers
    config.layers.forEach(layer => {
      if (layer instanceof L.Layer && config.mapInstance) {
        config.mapInstance.removeLayer(layer);
      }
    });
    config.layers = [];
    
    // Add base tile layer again to ensure it's there
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      zIndex: 10
    }).addTo(config.mapInstance);
    
    config.layers.push(osmLayer);
    
    // Find the corresponding rainfall series
    const rainfallSeries = this.dadosGrafico.find(serie => serie.nome === config.name);
    if (!rainfallSeries) {
      console.error('Cannot find rainfall series for', config.name);
      return;
    }
    
    // Find agrupamento type from the original data
    let agrupamentoType = 'subbacia'; // Default
    
    // Try to extract the agrupamento from the series data if available
    if (rainfallSeries.data && Array.isArray(rainfallSeries.data)) {
      for (const dataItem of rainfallSeries.data) {
        if (dataItem.agrupamento) {
          agrupamentoType = dataItem.agrupamento.toLowerCase();
          console.log(`Found agrupamento type "${agrupamentoType}" for map ${config.name}`);
          break;
        }
      }
    } else {
      // Fallback to extracting from name
      agrupamentoType = this.getAgrupamentoFromMapName(config.name);
      console.log(`Using agrupamento type "${agrupamentoType}" based on map name`);
    }
    
    // Determine the appropriate GeoJSON data to use
    const geoJsonToUse = agrupamentoType === 'subbacia' || agrupamentoType.includes('sub')
      ? this.geoJSONData.subbacias 
      : this.geoJSONData.bacias;
      
    if (!geoJsonToUse) {
      console.error(`No GeoJSON data available for agrupamento "${agrupamentoType}"`);
      return;
    }
    
    console.log(`Using GeoJSON data for "${agrupamentoType}"`);
    
    // Extract the latest rainfall values for each location
    const rainfallValues = this.extractRainfallValues(rainfallSeries);
    
    // Create choropleth layer with improved property matching
    const rainfallLayer = L.geoJSON(geoJsonToUse, {
      style: (feature) => {
        if (!feature || !feature.properties) {
          return {
            fillColor: this.getRainfallColor(0),
            weight: 1,
            opacity: 1,
            color: 'white',
            fillOpacity: 0.7
          };
        }
        
        // Try multiple property fields to find a match
        let value = 0;
        let matchFound = false;
        
        // Properties to try in order of preference
        const propertiesToTry = [
          'id', 'ID', 'code', 'CODE', 'cod', 'COD', 
          'name', 'NAME', 'nome', 'NOME'
        ];
        
        // Try to match using each property
        for (const prop of propertiesToTry) {
          if (feature.properties[prop] && rainfallValues[feature.properties[prop]]) {
            value = rainfallValues[feature.properties[prop]];
            matchFound = true;
            break;
          }
        }
        
        // If no match, try case-insensitive matching for valorAgrupamento
        if (!matchFound) {
          const featureId = (feature.properties.id || feature.properties.name || '').toString();
          
          // Try direct match first
          if (rainfallValues[featureId]) {
            value = rainfallValues[featureId];
          } else {
            // Try case-insensitive match if direct match fails
            const lowerCaseId = featureId.toLowerCase();
            const valueKey = Object.keys(rainfallValues).find(
              key => key.toLowerCase() === lowerCaseId
            );
            
            if (valueKey) {
              value = rainfallValues[valueKey];
            }
          }
        }
        
        return {
          fillColor: this.getRainfallColor(value),
          weight: 1,
          opacity: 1,
          color: 'white',
          fillOpacity: 0.7
        };
      },
      onEachFeature: (feature, layer) => {
        if (!feature || !feature.properties) {
          return;
        }
        
        const featureId = feature.properties.id || '';
        const featureName = feature.properties.name || featureId;
        
        // Try to match with rainfall values using same logic as for styles
        let value = 0;
        let matchFound = false;
        
        // Properties to try in order of preference
        const propertiesToTry = [
          'id', 'ID', 'code', 'CODE', 'cod', 'COD', 
          'name', 'NAME', 'nome', 'NOME'
        ];
        
        // Try to match using each property
        for (const prop of propertiesToTry) {
          if (feature.properties[prop] && rainfallValues[feature.properties[prop]]) {
            value = rainfallValues[feature.properties[prop]];
            matchFound = true;
            break;
          }
        }
        
        // If no match, try case-insensitive matching
        if (!matchFound) {
          const featureIdStr = String(featureId);
          
          // Try direct match first
          if (rainfallValues[featureIdStr]) {
            value = rainfallValues[featureIdStr];
          } else {
            // Try case-insensitive match
            const lowerCaseId = featureIdStr.toLowerCase();
            const valueKey = Object.keys(rainfallValues).find(
              key => key.toLowerCase() === lowerCaseId
            );
            
            if (valueKey) {
              value = rainfallValues[valueKey];
            }
          }
        }
        
        layer.bindPopup(`
          <strong>${featureName}</strong><br>
          Precipitação: ${value.toFixed(2)} ${config.measuringUnit}
        `);
      }
    });
    
    // Add to map
    rainfallLayer.addTo(config.mapInstance);
    config.layers.push(rainfallLayer);
    
    // Add legend
    this.addRainfallLegend(config);
    
    // Fit bounds to the layer with a slight delay to ensure rendering
    setTimeout(() => {
      try {
        if (rainfallLayer.getBounds) {
          const bounds = rainfallLayer.getBounds();
          // Check if bounds are valid before fitting
          if (bounds.isValid()) {
            config.mapInstance?.fitBounds(bounds);
          } else {
            // Default to a view of Brazil if bounds are invalid
            config.mapInstance?.setView([-15.77972, -47.92972], 4);
          }
        } else {
          console.warn('Cannot fit bounds - layer has no getBounds method');
          // Default to a view of Brazil
          config.mapInstance?.setView([-15.77972, -47.92972], 4);
        }
        // Force map redraw
        config.mapInstance?.invalidateSize();
      } catch (e) {
        console.error('Error fitting bounds:', e);
        // Default to a view of Brazil in case of error
        config.mapInstance?.setView([-15.77972, -47.92972], 4);
      }
    }, 300);
    
    console.log(`Rainfall layer rendered for "${config.name}"`);
  }

  /**
   * Get the agrupamento (grouping type) from the map name
   */
  private getAgrupamentoFromMapName(mapName: string): string {
    const mapNameLower = mapName.toLowerCase();
    
    // Check if the map name contains subbacia or bacia
    if (mapNameLower.includes('subbacia') || mapNameLower.includes('sub-bacia')) {
      return 'subbacia';
    } else if (mapNameLower.includes('bacia')) {
      return 'bacia';
    } else if (mapNameLower.includes('submercado')) {
      return 'submercado';
    } else if (mapNameLower.includes('ree')) {
      return 'ree';
    }
    
    // Look for any other clues in the name
    if (mapNameLower.includes('grande') || 
        mapNameLower.includes('parana') || 
        mapNameLower.includes('tiete') || 
        mapNameLower.includes('paraguai')) {
      return 'bacia';
    }
    
    if (mapNameLower.includes('se') || 
        mapNameLower.includes('s') || 
        mapNameLower.includes('ne') || 
        mapNameLower.includes('n')) {
      return 'submercado';
    }
    
    // Default to subbacia as it's the most detailed
    return 'subbacia';
  }
  
  /**
   * Extract rainfall values from series data, accessing both direct properties and metadata
   */
  private extractRainfallValues(series: SerieProcessadaExtended): Record<string, number> {
    const values: Record<string, number> = {};
    
    if (!series.dados || series.dados.length === 0) {
      console.warn('No data points in series:', series.nome);
      return values;
    }
    
    // Sort data by date (most recent first)
    const sortedData = [...series.dados].sort((a, b) => 
      new Date(b.data).getTime() - new Date(a.data).getTime()
    );
    
    // Get the most recent date's data
    const mostRecentDate = new Date(sortedData[0].data);
    console.log(`Most recent date for "${series.nome}": ${mostRecentDate.toISOString()}`);
    
    // Find the original series data to access the valoresMapa array
    const originalSeries = this.dadosGrafico.find(s => s.nome === series.nome);
    if (!originalSeries || !originalSeries.dados) {
      console.warn(`Could not find original series data for ${series.nome}`);
      return values;
    }
    
    // Look for data structure that contains valoresMapa
    let valoresMapaFound = false;
    
    // Access the series data directly from the original input data structure
    if (originalSeries.data && Array.isArray(originalSeries.data)) {
      // Try to find valoresMapa in the data structure
      originalSeries.data.forEach((dataItem: any) => {
        if (dataItem.agrupamento && dataItem.valoresMapa && Array.isArray(dataItem.valoresMapa)) {
          console.log(`Found valoresMapa for agrupamento "${dataItem.agrupamento}" in series ${series.nome}`);
          
          // Filter to find values for most recent date
          const mostRecentValues = dataItem.valoresMapa.filter((valor: any) => {
            const valorDate = new Date(valor.dataReferente);
            // Allow for small time differences (same day)
            return valorDate.toDateString() === mostRecentDate.toDateString();
          });
          
          console.log(`Found ${mostRecentValues.length} values for date ${mostRecentDate.toDateString()}`);
          
          // Map location IDs to values
          mostRecentValues.forEach((valor: any) => {
            if (valor.valorAgrupamento && valor.valor !== undefined) {
              values[valor.valorAgrupamento] = valor.valor;
              valoresMapaFound = true;
            }
          });
        }
      });
    }
    
    // If we couldn't find valoresMapa in the expected structure,
    // try to use the dados field as a fallback
    if (!valoresMapaFound) {
      console.log('Falling back to dados field for rainfall values');
      
      // Filter to get most recent date's data
      const mostRecentData = sortedData.filter(d => 
        new Date(d.data).toDateString() === mostRecentDate.toDateString()
      );
      
      // Process the most recent data
      mostRecentData.forEach((dataPoint: any) => {
        // Try to find a location identifier in the data point
        let locationId = null;
        
        // Check if there's a "valorAgrupamento" property directly on the data point
        if (dataPoint.valorAgrupamento) {
          locationId = dataPoint.valorAgrupamento;
        } 
        // Or check if there's a metadados object with valorAgrupamento
        else if (dataPoint.metadados && dataPoint.metadados.valorAgrupamento) {
          locationId = dataPoint.metadados.valorAgrupamento;
        }
        // If there are region/id properties, try those as fallbacks
        else if (dataPoint.region || dataPoint.id || dataPoint.name || dataPoint.local) {
          locationId = dataPoint.region || dataPoint.id || dataPoint.name || dataPoint.local;
        }
        
        if (locationId && dataPoint.valor !== undefined) {
          values[locationId] = dataPoint.valor;
        }
      });
    }
    
    // Log how many mapping values we found
    const valueCount = Object.keys(values).length;
    console.log(`Extracted ${valueCount} rainfall values for ${series.nome}`);
    if (valueCount > 0) {
      // Log a sample of the values to help with debugging
      const sampleKeys = Object.keys(values).slice(0, 5);
      console.log('Sample values:', sampleKeys.map(key => `${key}: ${values[key]}`));
    }
    
    return values;
  }

  /**
   * Logs information about GeoJSON structure to help with debugging
   * @param geoJson The GeoJSON object to inspect
   */
  private inspectGeoJSON(geoJson: any): void {
    try {
      if (!geoJson) {
        console.warn('GeoJSON is null or undefined');
        return;
      }
      
      console.log('GeoJSON type:', geoJson.type);
      
      if (geoJson.features) {
        console.log('Number of features:', geoJson.features.length);
        
        if (geoJson.features.length > 0) {
          const sample = geoJson.features[0];
          console.log('Sample feature:', {
            type: sample.type,
            id: sample.id,
            properties: sample.properties,
            geometry_type: sample.geometry?.type
          });
          
          // Count property keys across all features
          const propertyKeys = new Set<string>();
          geoJson.features.forEach((feature: any) => {
            if (feature.properties) {
              Object.keys(feature.properties).forEach(key => propertyKeys.add(key));
            }
          });
          
          console.log('All property keys:', Array.from(propertyKeys));
        }
      } else {
        console.warn('GeoJSON missing features array');
      }
    } catch (error) {
      console.error('Error inspecting GeoJSON:', error);
    }
  }

  /**
   * Check for rainfall data and prepare Leaflet map configurations
   */
  private checkForRainfallData(): void {
    // Filter series to find rainfall data
    const rainfallSeries = this.dadosGrafico.filter(serie => 
      // Check mapType property first if available
      (serie.mapType && serie.mapType.toLowerCase() === 'chuva') || 
      // Or check data.agrupamento if available
      (serie.data && Array.isArray(serie.data) && 
        serie.data.some(item => item && item.agrupamento)) ||
      // Otherwise fall back to name-based detection
      (serie.nome && (
        serie.nome.toLowerCase().includes('chuva') || 
        serie.nome.toLowerCase().includes('precip')
      ))
    );
    
    this.hasRainfallData = rainfallSeries.length > 0;
    
    if (this.hasRainfallData) {
      console.log('Rainfall data found:', rainfallSeries.length, 'series');
      
      // Create a map config for each rainfall series
      this.rainfallMapConfigs = rainfallSeries.map(serie => ({
        id: this.generateUniqueId(),
        name: serie.nome,
        measuringUnit: serie.measuringUnit || 'mm',
        layers: []
      }));
      
      // Log the configs to help with debugging
      console.log('Created rainfall map configs:', 
        this.rainfallMapConfigs.map(c => ({ id: c.id, name: c.name }))
      );
    } else {
      console.log('No rainfall data available for Leaflet visualization');
      this.rainfallMapConfigs = [];
    }
  }

  /**
   * Initialize Leaflet maps for all rainfall data series
   */
  private initializeRainfallMaps(): void {
    console.log('Initializing Leaflet maps for rainfall data');
    
    // For each rainfall map configuration, create a Leaflet map
    this.rainfallMapConfigs.forEach((config, index) => {
      // Get the container element for this map
      const mapElementId = `leaflet-map-${config.id}`;
      
      // Use setTimeout to ensure DOM is ready
      setTimeout(() => {
        const mapElement = document.getElementById(mapElementId);
        
        if (!mapElement) {
          console.error('Map element not found for', config.name, 'with ID', mapElementId);
          return;
        }
        
        console.log(`Creating Leaflet map for ${config.name} in element ${mapElementId}`);
        
        // Explicitly set dimensions to ensure the map renders properly
        mapElement.style.height = '300px'; // Increased from 250px
        mapElement.style.width = '100%';
        
        // Create the map instance with explicit invalidateSize call
        const leafletMap = L.map(mapElement, {
          center: [-15.77972, -47.92972], // Center on Brazil
          zoom: 4,
          minZoom: 3,
          maxZoom: 10,
          attributionControl: true,
          zoomControl: true,
        });
        
        // Call invalidateSize after creation to ensure proper rendering
        setTimeout(() => {
          leafletMap.invalidateSize();
        }, 100);
        
        config.mapInstance = leafletMap;
        
        // Add base tile layer with higher z-index to ensure visibility
        const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          className: 'map-tiles', // Add class to target with CSS if needed
          zIndex: 10 // Higher z-index to ensure visibility
        }).addTo(leafletMap);
        
        config.layers.push(osmLayer);
        
        // Add GeoJSON data if available
        if (this.geoJSONData.subbacias || this.geoJSONData.bacias) {
          this.renderRainfallLayer(config);
        }
        
        // Invalidate size again after a delay to ensure map renders correctly
        setTimeout(() => {
          leafletMap.invalidateSize();
        }, 500);
        
        // Add debug message to help track size issues
        const containerSize = {
          width: mapElement.clientWidth,
          height: mapElement.clientHeight,
          offsetWidth: mapElement.offsetWidth,
          offsetHeight: mapElement.offsetHeight,
        };
        
        console.log(`Map container size for ${config.name}:`, containerSize);
        
        // Force another redraw after everything is settled
        setTimeout(() => {
          leafletMap.invalidateSize();
        }, 1000);
        
      }, 100 * (index + 1)); // Stagger initialization to prevent resource contention
    });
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
      
      div.innerHTML += `<h4>Precipitação (${config.measuringUnit})</h4>`;
      
      // Loop through intervals and generate a color square with label for each
      for (let i = 0; i < grades.length; i++) {
        const from = grades[i];
        const to = grades[i + 1];
        
        div.innerHTML += 
          '<i style="background:' + this.getRainfallColor(from + 1) + '; width: 18px; height: 18px; float: left; margin-right: 8px; opacity: 0.7"></i> ' +
          from + (to ? '&ndash;' + to : '+') + '<br>';
      }
      
      return div;
    };
    
    legend.addTo(config.mapInstance);
    config.layers.push(legend);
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
   * Generate a unique ID for map elements
   */
  private generateUniqueId(): string {
    return 'map_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Creates configurations for standard (non-rainfall) maps using ECharts
   */
  private createStandardMapConfigurations() {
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

    // Group data by map type, excluding rainfall data
    const mapTypeGroups = this.groupByMapType();
    
    // Remove 'chuva' type as it will be handled by Leaflet
    delete mapTypeGroups['chuva'];
    
    console.log(
      'MapasGeograficosComponent: Standard map types found:',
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
      'standard map configurations'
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