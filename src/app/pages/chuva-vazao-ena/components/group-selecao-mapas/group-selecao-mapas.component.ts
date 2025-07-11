import {
  Component,
  NgModule,
  CUSTOM_ELEMENTS_SCHEMA,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../../modules/material.module';
import { NgxMultipleDatesModule } from 'ngx-multiple-dates';
import { MapasService, Map } from '../../../../services/ENA/mapas.service';
import { MatSelect } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';

interface MapaResultado {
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
interface MapaResultadoGroup {
  dataRodada: string;
  mapas: MapaResultado[];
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

interface MetadadosDisponiveisResponse {
  modelosDisponiveis: string[];
  rodadasDisponiveis: string[];
  gruposDisponiveis: string[];
  tiposViesDisponiveis: string[];
  membrosDisponiveis: string[];
  unidadesDisponiveis: string[];
  prioridadesDisponiveis: (string | null)[];
  tiposMapasDisponiveis: string[];
  geracoesDisponiveis: string[];
  basePropagacoesDisponiveis: string[];
  agrupamentosDisponiveis: string[];
  mapasDisponiveis: MapaInput[];
}
export interface DadoProcessado {
  data: string;
  valor: number;
  valorAgrupamento?: string;
}
export interface dadosGrafico {
  nome: string;
  dados: DadoProcessado[];
  measuringUnit: string;
  mapType: string;
  graphColor: string;
}

interface MapaProcessado extends MapaInput {}

@Component({
  selector: 'app-group-selecao-mapas',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    NgxMultipleDatesModule,
    FormsModule,
    ReactiveFormsModule,
    MatCheckboxModule,
  ],
  templateUrl: './group-selecao-mapas.component.html',
  styleUrls: ['./group-selecao-mapas.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GroupSelecaoMapasComponent implements OnInit {
  @Output() mapasSelecionados = new EventEmitter<Map[]>();
  @ViewChild('resultsSelect') resultsSelect!: MatSelect;
  @ViewChild('searchInput') searchInput!: ElementRef;

  searchText: string = '';
  filteredMapasResultados: MapaResultadoGroup[] = [];

  selectedDates: string[] = [];
  selectedModels: any[] = [];
  selectedCategorias: any = {
    rodadasSelecionadas: [],
    prioridadesSelecionadas: [],
    gruposSelecionados: [],
    viesesSelecionados: [],
    tiposMapasSelecionados: [],
  };
  selectedMembers: any[] = [];
  selectedMapsIDS: string[] = [];
  selectedMapValues: Map[] = [];

  modelosDisponiveis: any[] = [];
  modelosObservados: any[] = [];
  modelosPrevisao: any[] = [];
  rodadasDisponiveis: string[] = [];
  prioridadesDisponiveis: string[] = [];
  basePropagacoesDisponiveis: string[] = [];
  gruposDisponiveis: string[] = [];
  viesesDisponiveis: string[] = [];
  membrosDisponiveis: string[] = [];
  mapasDisponiveis: string[] = [];
  tiposMapasDisponiveis: string[] = [];

  mapasResultados: any[] = [];
  mapasResultadosGrouped: MapaResultadoGroup[] = [];
  private mapasSolicitados: Set<string> = new Set();
  private originalMapas: MapaInput[] = [];

  // Adicionar variável de controle de loading
  isLoading: boolean = false;
  selectAllLoading: boolean = false;

  constructor(private mapasService: MapasService) {}

  ngOnInit() {
    this.filteredMapasResultados = this.mapasResultadosGrouped;
  }

  filterResults(text: string) {
    this.searchText = text;

    if (!text) {
      this.filteredMapasResultados = this.mapasResultadosGrouped;
      return;
    }

    const searchTerm = text.toLowerCase();

    const selectedMapIds = new Set(this.selectedMapsIDS);

    this.filteredMapasResultados = this.mapasResultadosGrouped
      .map((group) => ({
        dataRodada: group.dataRodada,
        mapas: group.mapas.filter(
          (mapa) =>
            mapa.mapName.toLowerCase().includes(searchTerm) ||
            selectedMapIds.has(mapa.mapId)
        ),
      }))
      .filter((group) => group.mapas.length > 0);
  }

  clearSearch() {
    this.searchText = '';
    this.filterResults('');
  }

  onDatesChange(event: any): void {
    this.selectedDates = event;
    this.onDatePickerClosed();
  }

  onDatePickerClosed() {
    const formattedDates = this.selectedDates.map((date) => {
      const d = new Date(date);
      d.setUTCHours(0, 0, 0, 0);
      return d.toISOString();
    });

    if (formattedDates.length === 0) {
      this.modelosDisponiveis = [];
      this.rodadasDisponiveis = [];
      this.gruposDisponiveis = [];
      this.viesesDisponiveis = [];
      this.membrosDisponiveis = [];
      this.mapasResultadosGrouped = [];
      this.filteredMapasResultados = [];
      return;
    }

    this.isLoading = true;

    this.mapasService.findAllMetadataByDataRodada(formattedDates).subscribe({
      next: (response) => {
        this.fillSelects(response);
        this.isLoading = false;

        // Add timeout to check for results after metadata is processed
        setTimeout(() => {}, 0);
      },
      error: (error) => {
        console.error('Erro ao buscar metadados:', error);
        this.isLoading = false;
      },
    });
  }

  fillSelects(response: MetadadosDisponiveisResponse) {
    // Todos os metadados necessários dos modelos das datas selecionadas
    this.modelosDisponiveis = response.modelosDisponiveis || [];

    // Dados para o select "Modelos" e "Categorias"
    this.modelosObservados = this.modelosDisponiveis.filter((modelo) =>
      ['ACOMPH', 'CHUVA-GPM'].includes(modelo.toUpperCase())
    );
    this.modelosPrevisao = this.modelosDisponiveis.filter(
      (modelo) => !['ACOMPH', 'CHUVA-GPM'].includes(modelo.toUpperCase())
    );

    // Dados para os selects "Modelos"
    this.rodadasDisponiveis = response.rodadasDisponiveis || [];
    this.prioridadesDisponiveis =
      response.prioridadesDisponiveis
        ?.filter((p) => p !== null)
        .map((prioridade) => prioridade.toUpperCase()) || [];
    this.gruposDisponiveis =
      response.gruposDisponiveis.map((grupo) => grupo.toUpperCase()) || [];
    this.basePropagacoesDisponiveis = response.basePropagacoesDisponiveis || [];
    this.viesesDisponiveis = response.tiposViesDisponiveis || [];
    this.membrosDisponiveis = response.membrosDisponiveis || [];
    this.tiposMapasDisponiveis =
      response.tiposMapasDisponiveis.map((tipo) => tipo.toUpperCase()) || [];

    this.originalMapas = [];
    if (response.mapasDisponiveis && response.mapasDisponiveis.length > 0) {
      this.originalMapas = response.mapasDisponiveis;
    }

    // Aplicar filtros existentes ou mostrar todos se não há filtros
    this.fillMapasDisponiveis();

    // Aplicar filtro de busca se existir
    if (this.searchText) {
      this.filterResults(this.searchText);
    }
  }

  onModelsChange(event: any) {
    this.selectedModels = event.value;
    this.fillMapasDisponiveis();
  }

  onCategoriasChange(event: any): void {
    // Initialize all arrays to empty
    this.selectedCategorias = {
      rodadasSelecionadas: [],
      prioridadesSelecionadas: [],
      gruposSelecionados: [],
      viesesSelecionados: [],
      tiposMapasSelecionados: [],
    };

    const selectedValues = event.value || [];

    selectedValues.forEach((item: any) => {
      switch (item.type) {
        case 'rodada':
          this.selectedCategorias.rodadasSelecionadas.push(item.value);
          break;
        case 'propagacao':
          // Don't modify basePropagacoesDisponiveis, just use it for filtering
          break;
        case 'prioridade':
          this.selectedCategorias.prioridadesSelecionadas.push(item.value);
          break;
        case 'grupo':
          this.selectedCategorias.gruposSelecionados.push(item.value);
          break;
        case 'vies':
          this.selectedCategorias.viesesSelecionados.push(item.value);
          break;
        case 'tipoMapa':
          this.selectedCategorias.tiposMapasSelecionados.push(item.value);
          break;
      }
    });

    this.fillMapasDisponiveis();
  }

  onMembersChange(event: any): void {
    this.selectedMembers = event.value || [];
    this.fillMapasDisponiveis();
  }

  fillMapasDisponiveis(): void {
    if (!this.originalMapas?.length) {
      this.mapasResultadosGrouped = [];
      this.filteredMapasResultados = [];
      return;
    }

    const hasFilters =
      this.selectedModels.length > 0 ||
      this.selectedCategorias.rodadasSelecionadas.length > 0 ||
      this.selectedCategorias.prioridadesSelecionadas.length > 0 ||
      this.selectedCategorias.gruposSelecionados.length > 0 ||
      this.selectedCategorias.viesesSelecionados.length > 0 ||
      this.selectedCategorias.tiposMapasSelecionados.length > 0 ||
      this.selectedMembers.length > 0;

    if (!hasFilters) {
      this.mapasResultadosGrouped = this.groupMapasByDate(this.originalMapas);
      this.filteredMapasResultados = JSON.parse(
        JSON.stringify(this.mapasResultadosGrouped)
      );
      return;
    }

    const filteredMapas = this.originalMapas.filter((mapa, index) => {
      // Model match - compare case-insensitively to avoid uppercase/lowercase issues
      const modelMatch =
        this.selectedModels.length === 0 ||
        this.selectedModels.some(
          (model) => model.toLowerCase() === mapa.modelo.toLowerCase()
        );

      // Rodada match
      const rodadaMatch =
        this.selectedCategorias.rodadasSelecionadas.length === 0 ||
        this.selectedCategorias.rodadasSelecionadas.includes(mapa.rodada);

      // Propagação match
      const propagacaoMatch = true; // Since we don't have proper propagacaoBase field, assume true

      // Prioridade match - compare case-insensitively
      const prioridadeMatch =
        this.selectedCategorias.prioridadesSelecionadas.length === 0 ||
        this.selectedCategorias.prioridadesSelecionadas.some(
          (p: string) => p.toLowerCase() === (mapa.priority || '').toLowerCase()
        );

      // Grupo match - compare case-insensitively
      const grupoMatch =
        this.selectedCategorias.gruposSelecionados.length === 0 ||
        this.selectedCategorias.gruposSelecionados.some(
          (grupo: string) =>
            grupo.toLowerCase() === (mapa.grupo || '').toLowerCase()
        );

      // Viés match - Fix the comparison logic
      const viesLabel = mapa.viez ? 'Com remoção de viés' : '';
      const viesMatch =
        this.selectedCategorias.viesesSelecionados.length === 0 ||
        this.selectedCategorias.viesesSelecionados.includes(viesLabel);

      // Membro match
      const membroMatch =
        this.selectedMembers.length === 0 ||
        this.selectedMembers.includes(mapa.membro);

      // Tipo mapa match - compare case-insensitively
      const tipoMapaMatch =
        this.selectedCategorias.tiposMapasSelecionados.length === 0 ||
        this.selectedCategorias.tiposMapasSelecionados.some(
          (tipo: string) =>
            tipo.toLowerCase() === (mapa.mapType || '').toLowerCase()
        );

      const finalMatch =
        modelMatch &&
        rodadaMatch &&
        propagacaoMatch &&
        prioridadeMatch &&
        grupoMatch &&
        viesMatch &&
        membroMatch &&
        tipoMapaMatch;

      // Log detailed info for first few items or failed matches
      if (index < 3 || !finalMatch) {
        //   mapa: {
        //     modelo: mapa.modelo,
        //     rodada: mapa.rodada,
        //     prioridade: mapa.prioridade,
        //     grupo: mapa.grupo,
        //     viez: mapa.viez,
        //     viesLabel,
        //     membro: mapa.membro,
        //     tipo: mapa.tipo
        //   },
        //   matches: {
        //     modelMatch,
        //     rodadaMatch,
        //     propagacaoMatch,
        //     prioridadeMatch,
        //     grupoMatch,
        //     viesMatch,
        //     membroMatch,
        //     tipoMapaMatch,
        //     finalMatch
        //   }
        // });
      }

      return finalMatch;
    });

    this.mapasResultadosGrouped = this.groupMapasByDate(filteredMapas);
    this.filteredMapasResultados = JSON.parse(
      JSON.stringify(this.mapasResultadosGrouped)
    );
  }

  groupMapasByDate(mapas: MapaInput[]): MapaResultadoGroup[] {
    if (!mapas || mapas.length === 0) {
      return [];
    }

    const groupedObj: { [date: string]: MapaResultadoGroup } = {};

    mapas.forEach((mapa) => {
      const date = mapa.dataRodada
        ? mapa.dataRodada.split('T')[0] || mapa.dataRodada
        : 'unknown';
      if (mapa.membro.toLowerCase() == 'ensemble' || Number(mapa.membro) == 0) {
        if (!groupedObj[date]) {
          groupedObj[date] = { dataRodada: date, mapas: [] };
        }

        groupedObj[date].mapas.push(mapa);
      }
    });

    const result = Object.values(groupedObj);
    return result;
  }

  onMapsResultsChange(event: any): void {
    const novosMapsIDs = event.value || [];

    if (novosMapsIDs.length < this.selectedMapsIDS.length) {
      this.selectedMapValues = this.selectedMapValues.filter((valor) =>
        novosMapsIDs.includes(valor._id)
      );
      this.mapasService.processAndUpdateMapAggregation(this.selectedMapValues);
    }

    this.selectedMapsIDS = novosMapsIDs;

    const novosMapas = this.selectedMapsIDS.filter(
      (id) => !this.mapasSolicitados.has(id)
    );

    if (novosMapas.length > 0) {
      novosMapas.forEach((id) => {
        this.mapasSolicitados.add(id);
        this.getSelectedMapValues(id);
      });
    } else {
      this.atualizarGrafico();
    }
  }

  getSelectedMapValues(id: string) {
    this.mapasService.getMapById(id).subscribe({
      next: (response: Map) => {
        const responseComId = { ...response, _id: id };

        const index = this.selectedMapValues.findIndex(
          (valor) => valor._id === id
        );

        if (index === -1) {
          this.selectedMapValues.push(responseComId);
        } else {
          this.selectedMapValues[index] = responseComId;
        }

        this.mapasService.processAndUpdateMapAggregation(
          this.selectedMapValues
        );
        this.atualizarGrafico();
      },
      error: (error) => {
        console.error(`Error fetching map ${id}:`, error);
        this.mapasSolicitados.delete(id); // Remover do conjunto para permitir tentar novamente
      },
    });
  }

  atualizarGrafico() {
    this.mapasSelecionados.emit(this.selectedMapValues);
  }

  private clearMapasDisponiveisSelecionados(): void {
    this.selectedMapsIDS = [];
    this.selectedMapValues = [];
    this.mapasSolicitados.clear();
    this.mapasService.processAndUpdateMapAggregation([]);
    this.atualizarGrafico();
  }

  clearAllSelections() {
    this.searchText = '';
    this.filteredMapasResultados = [];
    this.selectedModels = [];
    this.selectedCategorias = {
      rodadasSelecionadas: [],
      prioridadesSelecionadas: [],
      gruposSelecionados: [],
      viesesSelecionados: [],
      tiposMapasSelecionados: [],
    };
    this.selectedMembers = [];
    this.selectedMapsIDS = [];
    this.selectedDates = [];

    this.modelosDisponiveis = [];
    this.modelosObservados = [];
    this.modelosPrevisao = [];
    this.rodadasDisponiveis = [];
    this.prioridadesDisponiveis = [];
    this.gruposDisponiveis = [];
    this.viesesDisponiveis = [];
    this.membrosDisponiveis = [];
    this.tiposMapasDisponiveis = [];

    this.mapasResultadosGrouped = [];
    this.originalMapas = [];

    this.clearMapasDisponiveisSelecionados();
  }

  selectAllMaps(): void {
    const allMapIds: string[] = [];

    this.filteredMapasResultados.forEach((group) => {
      group.mapas.forEach((mapa) => {
        allMapIds.push(mapa.mapId);
      });
    });

    if (allMapIds.length === 0) {
      return;
    }

    this.selectedMapsIDS = allMapIds;

    // Ativar loading antes de buscar todos os mapas
    this.selectAllLoading = true;

    // Count for tracking fetched maps
    let fetchedCount = 0;
    const totalToFetch = allMapIds.length;

    // Use Promise.all to ensure all maps are fetched before updating
    const fetchPromises = allMapIds.map((id) => {
      if (!this.mapasSolicitados.has(id)) {
        this.mapasSolicitados.add(id);
        // Return a Promise for each map fetch
        return new Promise<void>((resolve) => {
          this.mapasService.getMapById(id).subscribe(
            (response: Map) => {
              const responseComId = { ...response, _id: id };
              const index = this.selectedMapValues.findIndex(
                (valor) => valor._id === id
              );
              if (index === -1) {
                this.selectedMapValues.push(responseComId);
              } else {
                this.selectedMapValues[index] = responseComId;
              }
              fetchedCount++;
              resolve();
            },
            (error) => {
              console.error(`Error fetching map ${id}:`, error);
              // Still resolve to continue with other maps
              resolve();
            }
          );
        });
      } else {
        // Already fetched, just resolve
        return Promise.resolve();
      }
    });

    // Wait for all maps to be fetched before updating UI
    Promise.all(fetchPromises).then(() => {
      this.mapasService.processAndUpdateMapAggregation(this.selectedMapValues);
      this.atualizarGrafico();
      // Desativar loading após processar todos os mapas
      this.selectAllLoading = false;
    });
  }

  selectAllFilteredMaps(): void {
    const allFilteredMapIds: string[] = [];

    this.filteredMapasResultados.forEach((group) => {
      group.mapas.forEach((mapa) => {
        allFilteredMapIds.push(mapa.mapId);
      });
    });

    if (allFilteredMapIds.length === 0) {
      return;
    }

    // Merge with existing selections to avoid duplicates
    const uniqueMapIds = [
      ...new Set([...this.selectedMapsIDS, ...allFilteredMapIds]),
    ];
    this.selectedMapsIDS = uniqueMapIds;

    // Ativar loading antes de buscar todos os mapas
    this.selectAllLoading = true;

    // Fetch only new maps that haven't been requested yet
    const newMapIds = allFilteredMapIds.filter(
      (id) => !this.mapasSolicitados.has(id)
    );

    if (newMapIds.length === 0) {
      // All maps already fetched, just update
      this.selectAllLoading = false;
      this.atualizarGrafico();
      return;
    }

    // Use Promise.all to ensure all new maps are fetched before updating
    const fetchPromises = newMapIds.map((id) => {
      this.mapasSolicitados.add(id);
      return new Promise<void>((resolve) => {
        this.mapasService.getMapById(id).subscribe(
          (response: Map) => {
            const responseComId = { ...response, _id: id };
            const index = this.selectedMapValues.findIndex(
              (valor) => valor._id === id
            );
            if (index === -1) {
              this.selectedMapValues.push(responseComId);
            } else {
              this.selectedMapValues[index] = responseComId;
            }
            resolve();
          },
          (error) => {
            console.error(`Error fetching map ${id}:`, error);
            resolve();
          }
        );
      });
    });

    // Wait for all maps to be fetched before updating UI
    Promise.all(fetchPromises).then(() => {
      this.mapasService.processAndUpdateMapAggregation(this.selectedMapValues);
      this.atualizarGrafico();
      this.selectAllLoading = false;
    });
  }

  deselectAllMaps(): void {
    this.selectedMapsIDS = [];
    this.selectedMapValues = [];
    this.mapasSolicitados.clear();
    this.mapasService.processAndUpdateMapAggregation([]);
    this.atualizarGrafico();
  }

  // Add these new functions to help with Angular change detection
  trackByDate(index: number, item: MapaResultadoGroup): string {
    return item.dataRodada;
  }

  trackById(index: number, item: any): string {
    return item._id;
  }
}
