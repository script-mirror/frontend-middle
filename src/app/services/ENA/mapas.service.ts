import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, map } from 'rxjs/operators'; // Add map operator here
import { environment } from '../../../environments/environment';
import { Service } from '../service';

// New interfaces
export interface Map {
  _id: string;
  dataRodada: string;
  dataFinal: string;
  mapName: string;
  mapType: string;
  idType: string;
  modelo: string;
  priority: string;
  grupo: string;
  rodada: string;
  viez: boolean;
  membro: string;
  color: string;
  measuringUnit: string;
  propagationBase: string | null;
  generationProcess: string | null;
  data: MapaContent[];
  relatedMaps: RelatedMap[];
  mapAvailable?: boolean;
  graphType?: string;
}

interface RelatedMap {
  type: string;
  mapId: string;
}

interface Agrupamento {
  valorAgrupamento: string;
  tipo: string;
}

export interface ValorMapa {
  valor: number;
  dataReferente: Date;
  valorAgrupamento: string;
}

export interface MapaContent {
  valoresMapa: ValorMapa[];
  agrupamento: string;
}

interface MapaInput {
  mapName: string;
  mapId: string;
  createdAt: string;
  dataFinal: string;
  dataRodada: string;
  generationProcess: string;
  graphType: string;
  grupo: string;
  idType: string;
  mapType: string;
  measuringUnit: string;
  membro: string;
  modelo: string;
  priority: string;
  propagationBase: string;
  rodada: string;
  updatedAt: string;
  viez: string;
}
export interface ModelMetadata {
  modelosDisponiveis: string[];
  rodadasDisponiveis: string[];
  gruposDisponiveis: string[];
  tiposViesDisponiveis: string[];
  membrosDisponiveis: string[];
  unidadesDisponiveis: string[];
  prioridadesDisponiveis: string[];
  tiposMapasDisponiveis: string[];
  geracoesDisponiveis: string[];
  basePropagacoesDisponiveis: string[];
  agrupamentosDisponiveis: string[];
  mapasDisponiveis: MapaInput[];
}

// Interface for subbacias.json GeoJSON file
export interface geoJSON {
  description: string;
  geoJson: SubbaciasGeoJSON;
  name: string;
}

export interface SubbaciasGeoJSON {
  type: 'FeatureCollection';
  features: SubbaciaFeature[];
}

export interface SubbaciaFeature {
  type: 'Feature';
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][]; // 3D array for Polygon, 4D for MultiPolygon
  };
  properties: {
    nome?: string;
    cod?: string;
    submercado?: string;
    bacia?: string;
    valorChuva?: number;
  };
}

/**
 * Interface for map data received from backend
 */
export interface MapData {
  id: string;
  name: string;
  type: string;
  unit: string;
  values: Record<string, number>;
  geoJson?: any;
  min?: number;
  max?: number;
}

@Injectable({
  providedIn: 'root',
})
export class MapasService extends Service {
  private mapValuesSubject = new BehaviorSubject<any[]>([]);
  mapValues$ = this.mapValuesSubject.asObservable();

  private agrupamentosSubject = new BehaviorSubject<Agrupamento[]>([]);
  agrupamentos$ = this.agrupamentosSubject.asObservable();

  // Cache for GeoJSON data
  private geoJsonCache: Record<string, any> = {};

  constructor(http: HttpClient) {
    super(http);
  }

  processAndUpdateMapAggregation(values: any[]) {
    this.mapValuesSubject.next(values);

    console.log('Valores recebidos:', values);

    const agrupamentosUnicos = values.reduce((acc: Agrupamento[], mapa) => {
      console.log('Processando mapa:', mapa.mapName);

      mapa.data.forEach((dataItem: any) => {
        const tipo = dataItem.agrupamento; // Get the grouping type directly

        dataItem.valoresMapa.forEach((valorMapa: any) => {
          const valorAgrupamento = valorMapa.valorAgrupamento;

          if (valorAgrupamento && tipo) {
            const normalizedTipo = tipo.toLowerCase();

            if (
              !acc.some(
                (a) =>
                  a.valorAgrupamento === valorAgrupamento &&
                  a.tipo === normalizedTipo
              )
            ) {
              acc.push({
                valorAgrupamento: valorAgrupamento,
                tipo: normalizedTipo,
              });
            }
          }
        });
      });

      return acc;
    }, []);

    console.log('Agrupamentos únicos encontrados:', agrupamentosUnicos);
    this.agrupamentosSubject.next(agrupamentosUnicos);
  }

  findAllMetadataByDataRodada(
    datasEscolhidas: string[]
  ): Observable<ModelMetadata> {
    const params = datasEscolhidas
      .map((data) => `datas=${encodeURIComponent(data)}`)
      .join('&');

    return this.get(`model?${params}`).pipe(
      map((response: any) => response as ModelMetadata),
      catchError(this.handleError)
    );
  }

  getMapById(id: string): Observable<Map> {
    return this.get(`map/${id}`) as Observable<Map>;
  }

  getAllMapValuesByDates(
    dates: string[],
    selectedMapIds?: string[]
  ): Observable<any[]> {
    let params = new HttpParams();

    // Sempre adiciona as datas como parâmetro obrigatório
    dates.forEach((date) => {
      params = params.append('datas', date);
    });

    // Se há IDs selecionados, adiciona como parâmetro opcional
    if (selectedMapIds && selectedMapIds.length > 0) {
      selectedMapIds.forEach((id) => {
        params = params.append('mapIds', id);
      });
    }

    return this.get('map/all_values', { params }) as Observable<any[]>;
  }

  /**
   * Gets GeoJSON data for visualization
   * @param name Optional specific GeoJSON name to request
   * @returns Observable with GeoJSON data
   */
  getGeoJSONData(name: string = 'subbacias'): Observable<geoJSON> {
    if (this.geoJsonCache[name]) {
      return new Observable((observer) => {
        observer.next(this.geoJsonCache[name]);
        observer.complete();
      });
    }

    return this.get(`geojson/${name}`).pipe(
      map((response: any) => {
        this.geoJsonCache[name] = response;
        return response;
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Get map data by ID from the backend
   * @param mapId The unique identifier for the map
   * @returns Observable with map data
   */
  getMapDataById(mapId: string): Observable<MapData> {
    return this.get(`${this.apiUrl}/mapas/${mapId}`).pipe(
      map((response: any) => response as MapData)
    );
  }

  private handleError(error: any): Observable<never> {
    console.error('Erro ocorrido:', error);
    return throwError('Algo não saiu como o esperado.');
  }
}
