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
  dataRodada: string;
  modelo: string;
  rodada: string;
  grupo: string;
  viez: boolean;
  membro?: string;
  mapName: string;
  _id: string;
}

interface MapaResultadoGroup {
  dataRodada: string;
  mapas: MapaResultado[];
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
  mapasDisponiveis: Array<{
    mapName: string;
    mapId: string;
  }>;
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
  private originalMapas: any[] = [];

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
            selectedMapIds.has(mapa._id)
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

    this.mapasService.findAllMetaDataByDataRodada(formattedDates).subscribe({
      next: (response) => {
        console.log('Metadata loaded:', response);
        this.fillSelects(response);
        this.isLoading = false;

        // Add timeout to check for results after metadata is processed
        setTimeout(() => {
          if (this.mapasResultadosGrouped.length === 0) {
            console.warn('No map results available after metadata loaded');
          } else {
            console.log(
              `Available ${this.mapasResultadosGrouped.length} groups`
            );
          }
        }, 0);
      },
      error: (error) => {
        console.error('Erro ao buscar metadados:', error);
        this.isLoading = false;
      },
    });
  }

  fillSelects(response: MetadadosDisponiveisResponse) {
    this.modelosDisponiveis = response.modelosDisponiveis || [];

    // Separa os modelos em observados e previsões
    this.modelosObservados = this.modelosDisponiveis.filter((modelo) =>
      ['ACOMPH', 'CHUVA-GPM'].includes(modelo.toUpperCase())
    );

    this.modelosPrevisao = this.modelosDisponiveis.filter(
      (modelo) => !['ACOMPH', 'CHUVA-GPM'].includes(modelo.toUpperCase())
    );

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

    console.log(
      `Received ${response.mapasDisponiveis?.length || 0} mapas disponíveis`
    );

    // Create a completely new array for originalMapas
    this.originalMapas = [];
    if (response.mapasDisponiveis && response.mapasDisponiveis.length > 0) {
      this.originalMapas = response.mapasDisponiveis.map((mapa) => {
        return this.parseMapName(mapa.mapName, mapa.mapId);
      });
    }

    console.log(`Parsed ${this.originalMapas.length} mapas`);

    // Create new groupings
    this.mapasResultadosGrouped = this.groupMapasByDate(this.originalMapas);
    console.log(
      `Grouped into ${this.mapasResultadosGrouped.length} date groups`
    );

    // Ensure a new reference is created for Angular change detection
    this.filteredMapasResultados = JSON.parse(
      JSON.stringify(this.mapasResultadosGrouped)
    );
  }

  private parseMapName(mapName: string, mapId: string): any {
    const result: any = {
      _id: mapId,
      mapName: mapName,
      modelo: '',
      viez: false,
      grupo: '',
      rodada: '',
      membro: '',
      dataRodada: '',
      tipo: '',
      prioridade: '',
    };

    try {
      const parts = mapName.split('-');
      const viesIndex = parts.findIndex(
        (part) =>
          part.toLowerCase() === 'comvies' || part.toLowerCase() === 'semvies'
      );

      if (viesIndex === -1) {
        result.modelo = parts[0];
        result.viez = false;

        const datePartIndex = parts.findIndex((part) => /^\d{8}$/.test(part));
        if (datePartIndex !== -1) {
          const datePart = parts[datePartIndex];
          const ano = datePart.substring(0, 4);
          const mes = datePart.substring(4, 6);
          const dia = datePart.substring(6, 8);
          result.dataRodada = `${ano}-${mes}-${dia}`;

          if (datePartIndex + 1 < parts.length) {
            result.tipo = parts[datePartIndex + 1];
          }

          if (datePartIndex + 2 < parts.length) {
            result.prioridade = parts[datePartIndex + 2]?.toLowerCase();
          }
        }

        return result;
      }

      result.modelo = parts.slice(0, viesIndex).join('-');
      result.viez = parts[viesIndex].toLowerCase() === 'comvies';
      result.grupo = parts[viesIndex + 1] || '';

      const rodadaIndex = parts.findIndex((part) =>
        /^r\d+$/.test(part.toLowerCase())
      );
      if (rodadaIndex !== -1) {
        result.rodada = parts[rodadaIndex].substring(1);
      }

      const membroIndex = parts.findIndex((part) =>
        /^m\d+$/.test(part.toLowerCase())
      );
      if (membroIndex !== -1) {
        result.membro = parts[membroIndex].substring(1);
      }

      const datePartIndex = parts.findIndex((part) => /^\d{8}$/.test(part));
      if (datePartIndex !== -1) {
        const datePart = parts[datePartIndex];
        const ano = datePart.substring(0, 4);
        const mes = datePart.substring(4, 6);
        const dia = datePart.substring(6, 8);
        result.dataRodada = `${ano}-${mes}-${dia}`;

        if (datePartIndex + 1 < parts.length) {
          result.tipo = parts[datePartIndex + 1];
        }

        if (datePartIndex + 2 < parts.length) {
          result.prioridade = parts[datePartIndex + 2]?.toLowerCase();
        }
      }
    } catch (error) {
      console.error('Error parsing map name:', mapName, error);
    }

    return result;
  }

  onModelsChange(event: any) {
    this.selectedModels = event.value;
    console.log('Selected models changed:', this.selectedModels);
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
    console.log('Selected categorias:', selectedValues);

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

    console.log('Updated categorias:', this.selectedCategorias);
    this.fillMapasDisponiveis();
  }

  onMembersChange(event: any): void {
    this.selectedMembers = event.value || [];
    console.log('Selected members changed:', this.selectedMembers);
    this.fillMapasDisponiveis();
  }

  fillMapasDisponiveis(): void {
    if (!this.originalMapas?.length) {
      console.log('No original mapas available for filtering');
      this.mapasResultadosGrouped = [];
      this.filteredMapasResultados = [];
      return;
    }

    // Log current filter criteria for debugging
    console.log('Filtering with criteria:', {
      models: this.selectedModels,
      rodadas: this.selectedCategorias.rodadasSelecionadas,
      prioridades: this.selectedCategorias.prioridadesSelecionadas,
      grupos: this.selectedCategorias.gruposSelecionados,
      vieses: this.selectedCategorias.viesesSelecionados,
      tiposMapas: this.selectedCategorias.tiposMapasSelecionados,
      membros: this.selectedMembers,
    });

    const filteredMapas = this.originalMapas.filter((mapa) => {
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
          (p: string) =>
            p.toLowerCase() === (mapa.prioridade || '').toLowerCase()
        );

      // Grupo match - compare case-insensitively
      const grupoMatch =
        this.selectedCategorias.gruposSelecionados.length === 0 ||
        this.selectedCategorias.gruposSelecionados.some(
          (grupo: string) =>
            grupo.toLowerCase() === (mapa.grupo || '').toLowerCase()
        );

      // Viés match - Fix the comparison logic
      const viesLabel = mapa.viez
        ? 'Com remoção de viés (Sem viés)'
        : 'Sem remoção de viés (Original)';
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
            tipo.toLowerCase() === (mapa.tipo || '').toLowerCase()
        );

      return (
        modelMatch &&
        rodadaMatch &&
        propagacaoMatch &&
        prioridadeMatch &&
        grupoMatch &&
        viesMatch &&
        membroMatch &&
        tipoMapaMatch
      );
    });

    console.log(
      `Filtered from ${this.originalMapas.length} to ${filteredMapas.length} mapas`
    );

    this.mapasResultadosGrouped = this.groupMapasByDate(filteredMapas);
    console.log(
      `After filtering: ${this.mapasResultadosGrouped.length} groups with ${filteredMapas.length} total mapas`
    );

    // Create completely new reference for Angular change detection
    this.filteredMapasResultados = JSON.parse(
      JSON.stringify(this.mapasResultadosGrouped)
    );

    // Apply search filter if there's active search text
    if (this.searchText) {
      this.filterResults(this.searchText);
    }
  }

  groupMapasByDate(mapas: any[]): MapaResultadoGroup[] {
    if (!mapas || mapas.length === 0) {
      console.log('No mapas to group');
      return [];
    }

    const groupedObj: { [date: string]: MapaResultadoGroup } = {};

    mapas.forEach((mapa) => {
      const date = mapa.dataRodada
        ? mapa.dataRodada.split('T')[0] || mapa.dataRodada
        : 'unknown';

      if (!groupedObj[date]) {
        groupedObj[date] = { dataRodada: date, mapas: [] };
      }

      groupedObj[date].mapas.push(mapa);
    });

    const result = Object.values(groupedObj);
    console.log(
      `Grouped ${mapas.length} mapas into ${result.length} date groups`
    );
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

  clearSelections() {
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
        allMapIds.push(mapa._id);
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

    console.log(`Fetching ${totalToFetch} maps with Select All`);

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
              console.log(`Fetched map ${fetchedCount}/${totalToFetch}: ${id}`);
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
      console.log(`All ${fetchedCount} maps fetched, updating UI`);
      this.mapasService.processAndUpdateMapAggregation(this.selectedMapValues);
      this.atualizarGrafico();
      // Desativar loading após processar todos os mapas
      this.selectAllLoading = false;
    });
  }

  // Add these new functions to help with Angular change detection
  trackByDate(index: number, item: MapaResultadoGroup): string {
    return item.dataRodada;
  }

  trackById(index: number, item: any): string {
    return item._id;
  }
}
