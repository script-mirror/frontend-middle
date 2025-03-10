import { Component, NgModule, CUSTOM_ELEMENTS_SCHEMA, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../modules/material.module';
import { NgxMultipleDatesModule, DateClass, DateRemoveEvent } from 'ngx-multiple-dates';
import { MapasService, Map } from '../../../services/ENA/mapas.service';
import { GroupFilterMapasComponent } from '../group-filter-mapas/group-filter-mapas.component';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { group } from '@angular/animations';
import { Observable } from 'rxjs';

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

interface MapResponse {
  modelosDisponiveis: string[];
  rodadasDisponiveis: string[];
  gruposDisponiveis: string[];
  tiposViesDisponiveis: string[];
  membrosDisponiveis: string[];
  unidadesDisponiveis: string[];
  prioridadesDisponiveis: (string | null)[];
  tiposMapasDisponiveis: string[];
  geracoesDisponiveis: string[];
  agrupamentosDisponiveis: string[];
  mapasDisponiveis: Array<{
    mapName: string;
    mapId: string;
  }>;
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
  ],
  templateUrl: './group-selecao-mapas.component.html',
  styleUrls: ['./group-selecao-mapas.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class GroupSelecaoMapasComponent implements OnInit {
  @Output() dadosGrafico = new EventEmitter<any[]>();   

  selectedDates: string[] = [];
  selectedModels: any[] = [];
  selectedCategorias: any = {
    rodadasSelecionadas: [],
    prioridadesSelecionadas: [],
    gruposSelecionados: [],
    viesesSelecionados: [],
    tiposMapasSelecionados: []
  };
  selectedMembers: any[] = [];
  selectedMapsIDS: string[] = [];
  selectedMapValues: any[] = [];

  modelosDisponiveis: any[] = [];
  rodadasDisponiveis: string[] = [];
  prioridadesDisponiveis: string[] = [];
  gruposDisponiveis: string[] = [];
  viesesDisponiveis: string[] = [];
  membrosDisponiveis: string[] = [];
  mapasDisponiveis: string[] = [];
  tiposMapasDisponiveis: string[] = [];

  mapasResultados: any[] = [];
  mapasResultadosGrouped: MapaResultadoGroup[] = [];
  private mapasSolicitados: Set<string> = new Set();
  private originalMapas: any[] = [];

  constructor(private mapasService: MapasService) {}

  ngOnInit() {}

  onDatesChange(event: any): void {
    this.selectedDates = event;
    this.onDatePickerClosed();
  }

  onDatePickerClosed() {
    const formattedDates = this.selectedDates.map(date => {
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
      return;
    }
    console.log('formattedDates: ', formattedDates);
    this.mapasService.findAllMetaDataByDataRodada(formattedDates).subscribe(response => {
      this.fillSelects(response);
      this.fillMapasDisponiveis();
    });
  }

  fillSelects(response: MapResponse) {
    this.modelosDisponiveis = response.modelosDisponiveis || [];
    this.rodadasDisponiveis = response.rodadasDisponiveis || [];
    this.prioridadesDisponiveis = response.prioridadesDisponiveis?.filter(p => p !== null) || [];
    this.gruposDisponiveis = response.gruposDisponiveis || [];
    this.viesesDisponiveis = response.tiposViesDisponiveis || [];
    this.membrosDisponiveis = response.membrosDisponiveis || [];
    this.tiposMapasDisponiveis = response.tiposMapasDisponiveis || [];
    
    // Store original parsed data
    this.originalMapas = response.mapasDisponiveis.map(mapa => {
      const parts = mapa.mapName.split('-');
      
      const modelo = parts[0];
      const viez = parts[1] === 'comvies'; 
      const grupo = parts[2];
      const rodada = parts[3].substring(1); 
      const membro = parts[4].substring(1); 
      const dataPart = parts[5];
      const ano = dataPart.substring(0, 4);
      const mes = dataPart.substring(4, 6);
      const dia = dataPart.substring(6, 8);
      const dataRodada = `${ano}-${mes}-${dia}`;
      const tipo = parts[6];
      const prioridade = parts[7]?.toLowerCase();
  
      return {
        _id: mapa.mapId,
        mapName: mapa.mapName,
        modelo,
        viez,
        grupo,
        rodada,
        membro,
        dataRodada,
        tipo,
        prioridade
      };
    });

    this.mapasResultadosGrouped = this.groupMapasByDate(this.originalMapas);
  }

  onModelsChange(event: any) {
    this.selectedModels = event.value;
    this.clearMapasDisponiveisSelecionados(); 
    this.fillMapasDisponiveis(); 
  }

  onCategoriasChange(event: any): void {
    this.selectedCategorias = {
      rodadasSelecionadas: [],
      prioridadesSelecionadas: [],
      gruposSelecionados: [],
      viesesSelecionados: [],
      tiposMapasSelecionados: []
    };
  
    const selectedValues = event.value || [];
    
    selectedValues.forEach((item: any) => {
      switch (item.type) {
        case 'rodada':
          this.selectedCategorias.rodadasSelecionadas.push(item.value);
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
  
    this.clearMapasDisponiveisSelecionados(); 
    this.fillMapasDisponiveis();
  }

  onMembersChange(event: any): void {
    this.selectedMembers = event.value || [];
    this.clearMapasDisponiveisSelecionados(); // Limpa seleções de mapas
    this.fillMapasDisponiveis();
  }

  fillMapasDisponiveis(): void {
    if (!this.originalMapas?.length) return;

    const filteredMapas = this.originalMapas.filter(mapa => {
      const modelMatch = this.selectedModels.length === 0 || 
                        this.selectedModels.includes(mapa.modelo);
  
      const rodadaMatch = this.selectedCategorias.rodadasSelecionadas.length === 0 ||
                         this.selectedCategorias.rodadasSelecionadas.includes(mapa.rodada);
  
      const prioridadeMatch = this.selectedCategorias.prioridadesSelecionadas.length === 0 ||
                             this.selectedCategorias.prioridadesSelecionadas.some((p: string) => p.toLowerCase() === mapa.prioridade?.toLowerCase());;
  
      const grupoMatch = this.selectedCategorias.gruposSelecionados.length === 0 ||
                        this.selectedCategorias.gruposSelecionados.includes(mapa.grupo);
  
      const viesLabel = mapa.viez ? 'Com remoção de viés (Sem viés)' : 'Sem remoção de viés (Original)';
      const viesMatch = this.selectedCategorias.viesesSelecionados.length === 0 ||
                       this.selectedCategorias.viesesSelecionados.includes(viesLabel);
  
      const membroMatch = this.selectedMembers.length === 0 ||
                         this.selectedMembers.includes(mapa.membro);

      const tipoMapaMatch = this.selectedCategorias.tiposMapasSelecionados.length === 0 ||
                           this.selectedCategorias.tiposMapasSelecionados.includes(mapa.tipo);
  
      return modelMatch && rodadaMatch && prioridadeMatch && grupoMatch && viesMatch && membroMatch && tipoMapaMatch;
    });
  

    this.mapasResultadosGrouped = this.groupMapasByDate(filteredMapas);
  }

  groupMapasByDate(mapas: any[]): any[] {
    const grouped = mapas.reduce((acc: any, mapa: any) => {
      const date = mapa.dataRodada.split('T')[0];
      if (!acc[date]) {
        acc[date] = { dataRodada: date, mapas: [] };
      }
      acc[date].mapas.push(mapa);
      return acc;
    }, {});

    return Object.values(grouped);
  }

  onMapsResultsChange(event: any): void {
    const novosMapsIDs = event.value || [];
    
    if (novosMapsIDs.length < this.selectedMapsIDS.length) {
      this.selectedMapValues = this.selectedMapValues.filter(valor => 
        novosMapsIDs.includes(valor.id)
      );
      this.mapasService.processAndUpdateMapAggregation(this.selectedMapValues);
    }
  
    this.selectedMapsIDS = novosMapsIDs;
  
    const novosMapas = this.selectedMapsIDS.filter(id => !this.mapasSolicitados.has(id));
    
    if (novosMapas.length > 0) {
      novosMapas.forEach(id => {
        this.mapasSolicitados.add(id);
        this.getSelectedMapValues(id); 
      });
    } else {
      this.atualizarGrafico();
    }
  }

  getSelectedMapValues(id: string) {
    this.mapasService.getSelectedMapValues(id).subscribe((response: Map) => {
      // Adiciona ID ao response para identificação única
      const responseComId = { ...response, id };
      
      // Atualiza ou adiciona novos dados
      const index = this.selectedMapValues.findIndex(valor => valor.id === id);
      
      if (index === -1) {
        this.selectedMapValues.push(responseComId);
      } else {
        this.selectedMapValues[index] = responseComId;
      }
      
      // Atualiza o service com novos valores
      this.mapasService.processAndUpdateMapAggregation(this.selectedMapValues);
      this.atualizarGrafico();
    });
  }

  atualizarGrafico() {
    const dadosGrafico = this.selectedMapValues.map(valor => {
      return {
        nome: valor.mapName,
        dados: valor.dados
      };
    });

    this.dadosGrafico.emit(dadosGrafico);
  }

  private clearMapasDisponiveisSelecionados(): void {
    this.selectedMapsIDS = [];
    this.selectedMapValues = [];
    this.mapasSolicitados.clear();
    this.mapasService.processAndUpdateMapAggregation([]); // Limpa os valores no serviço
    this.atualizarGrafico(); // Atualiza o gráfico para refletir que não há mapas selecionados
  }

  clearSelections() {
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
}