import { Component, NgModule, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../modules/material.module';
import { NgxMultipleDatesModule, DateClass, DateRemoveEvent } from 'ngx-multiple-dates';
import { NestedSelectComponent } from '../nested-select/nested-select.component';
import { MapasService } from '../../../services/ENA/mapas.service';
import { GroupFilterMapasComponent } from '../group-filter-mapas/group-filter-mapas.component';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { group } from '@angular/animations';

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

@Component({
  selector: 'app-group-selecao-mapas',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    NgxMultipleDatesModule,
    FormsModule,
    ReactiveFormsModule,
    NestedSelectComponent,
    GroupFilterMapasComponent
  ],
  templateUrl: './group-selecao-mapas.component.html',
  styleUrl: './group-selecao-mapas.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})


export class GroupSelecaoMapasComponent implements OnInit {
  selectedDates: string[] = [];
  selectedModels: any[] = [];
  selectedCategorias: any[] = [];
  selectedMembers: any[] = [];
  selectedMapsIDS: string[] = [];
  selectedMapValues: any[] = [];

  modelosDisponiveis: any[] = [];
  rodadasDisponiveis: string[] = [];
  gruposDisponiveis: string[] = [];
  viesesDisponiveis: string[] = [];
  membrosDisponiveis: string[] = [];

  mapasSolicitados = new Set<string>();
  mapasResultados: any[] = [];
  mapasControl = new FormControl();
  mapasResultadosGrouped: MapaResultadoGroup[] = [];

  constructor(private mapasService: MapasService) {}

  ngOnInit() {
  }

  onDatesChange(event: any): void {
    this.selectedDates = event;
    this.onDatePickerClosed();
  }

  onDatePickerClosed() {
    const formattedDates = this.selectedDates.map(date => new Date(date).toISOString().split('T')[0]);

    if (formattedDates.length === 0) {
      this.modelosDisponiveis = [];
      this.rodadasDisponiveis = [];
      this.gruposDisponiveis = [];
      this.viesesDisponiveis = [];
      this.membrosDisponiveis = [];
      return;
    }

    this.mapasService.findModelsByDataRodada(formattedDates).subscribe(response => {
      this.fillSelectModelos(response);
    });
  }

  fillSelectModelos(response: any) {
    this.modelosDisponiveis = [];

    const groupedModelos = response.reduce((acc: any, curr: any) => {
      const dataRodada = curr.dataRodada.split('T')[0];
      if (!acc[dataRodada]) {
        acc[dataRodada] = { dataRodada, modelosDisponiveis: [], mapasDisponiveis: [] };
      }
      acc[dataRodada].modelosDisponiveis.push(`${curr.modelo}-${dataRodada.replace(/-/g, '').substring(2)}`);
      acc[dataRodada].mapasDisponiveis.push(...curr.mapasDisponiveis);

      return acc;
    }, {});

    this.modelosDisponiveis = Object.values(groupedModelos);
  }

  onModelsChange(event: any) {
    this.selectedModels = event.value;
    console.log('Modelos Escolhidos: ', this.selectedModels);
    this.fillOtherSelects(this.selectedModels);
  }

  fillOtherSelects(selectedModels: any[]) {
    this.rodadasDisponiveis = [];
    this.gruposDisponiveis = [];
    this.viesesDisponiveis = [];
    this.membrosDisponiveis = [];

    selectedModels.forEach(selectedModel => {
      const [model, date] = selectedModel.split('-');
      const selectedData = this.modelosDisponiveis.find(group => group.dataRodada.replace(/-/g, '').substring(2) === date);

      if (selectedData && selectedData.mapasDisponiveis) {
        selectedData.mapasDisponiveis.forEach((mapa: any) => {
          if (mapa.modelo === model) {
            if (!this.rodadasDisponiveis.includes(mapa.rodada)) {
              this.rodadasDisponiveis.push(mapa.rodada);
            }
            if (!this.gruposDisponiveis.includes(mapa.grupo)) {
              this.gruposDisponiveis.push(mapa.grupo);
            }
            const viezLabel = mapa.viez ? 'Com remoção de viés (Original)' : 'Sem remoção de viés (Sem viés)';
            if (!this.viesesDisponiveis.includes(viezLabel)) {
              this.viesesDisponiveis.push(viezLabel);
            }
            if (mapa.membro !== undefined && !this.membrosDisponiveis.includes(mapa.membro)) {
              this.membrosDisponiveis.push(mapa.membro);
            }
          }
        });
      }
    });
  }

  onCategoriasChange(event: any) {
    this.selectedCategorias = event.value;

    const rodadasSelecionadas: any[] = [];
    const gruposSelecionados: any[] = [];
    const opcoesViesSelecionadas: any[] = [];

    this.selectedCategorias.forEach((item: any) => {
      if (this.rodadasDisponiveis.includes(item)) {
        rodadasSelecionadas.push(item);
      } else if (this.gruposDisponiveis.includes(item)) {
        gruposSelecionados.push(item);
      } else if (this.viesesDisponiveis.includes(item)) {
        if (item === 'Com remoção de viés (Original)') {
          opcoesViesSelecionadas.push('comvies');
        } else {
          opcoesViesSelecionadas.push('semvies');
        }
      }
    });

    this.groupParams(rodadasSelecionadas, gruposSelecionados, opcoesViesSelecionadas);
  }

  onMembersChange(event: any): void {
    this.selectedMembers = event.value;
    console.log('Membros Escolhidos: ', this.selectedMembers);
  }

  groupParams(rodadasSelecionadas: any[], gruposSelecionados: any[], opcoesViesSelecionadas: any[]): void {
    const paramsModels = [
      {
        rodadas: rodadasSelecionadas,
        grupos: gruposSelecionados,
        opcoesVies: opcoesViesSelecionadas,
        membros: this.selectedMembers
      }
    ];

    console.log(paramsModels);

    this.fillSelectResults(this.selectedModels, paramsModels);
  }

  fillSelectResults(selectedModels: any[], paramsModels: any[]) {
    this.mapasResultados = [];

    selectedModels.forEach(selectedModel => {
      const [model, date] = selectedModel.split('-');
      const selectedData = this.modelosDisponiveis.find(group => group.dataRodada.replace(/-/g, '').substring(2) === date);

      if (selectedData && selectedData.mapasDisponiveis) {
        selectedData.mapasDisponiveis.forEach((mapa: any) => {
          if (mapa.modelo === model) {
            const matchesRodada = paramsModels[0].rodadas.length === 0 || paramsModels[0].rodadas.includes(mapa.rodada);
            const matchesGrupo = paramsModels[0].grupos.length === 0 || paramsModels[0].grupos.includes(mapa.grupo);
            const matchesViez = paramsModels[0].opcoesVies.length === 0 || paramsModels[0].opcoesVies.includes(mapa.viez ? 'comvies' : 'semvies');
            const matchesMembro = paramsModels[0].membros.length === 0 || paramsModels[0].membros.includes(mapa.membro);

            if (matchesRodada && matchesGrupo && matchesViez && matchesMembro) {
              this.mapasResultados.push(mapa);
            }
          }
        });
      }
    });

    const grouped = this.mapasResultados.reduce((acc: { [key: string]: MapaResultadoGroup }, curr: MapaResultado) => {
      const dataRodada = curr.dataRodada.split('T')[0];
      if (!acc[dataRodada]) {
        acc[dataRodada] = { dataRodada, mapas: [] };
      }
      acc[dataRodada].mapas.push(curr);
      return acc;
    }, {});

    this.mapasResultadosGrouped = Object.values(grouped);
  }

  onMapsResultsChange(event: any): void {
    const novosMapsIDs = event.value;
    
    // Limpar valores anteriores se a nova seleção for menor
    if (novosMapsIDs.length < this.selectedMapsIDS.length) {
      this.selectedMapValues = this.selectedMapValues.filter(valor => 
        novosMapsIDs.includes(valor.id)
      );
      this.mapasService.updateMapValues(this.selectedMapValues);
    }

    // Atualizar lista de IDs selecionados
    this.selectedMapsIDS = novosMapsIDs;

    // Buscar apenas mapas que ainda não foram solicitados
    const novosMapas = this.selectedMapsIDS.filter(id => !this.mapasSolicitados.has(id));
    
    // Se houver novos mapas para buscar
    if (novosMapas.length > 0) {
      novosMapas.forEach(id => {
        this.mapasSolicitados.add(id);
        this.getSelectedMapValues(id);
      });
    }
  }

  getSelectedMapValues(id: string) {
    this.mapasService.getSelectedMapValues(id).subscribe((response: Record<string, any>) => {
      const responseComId = { ...response, id };
      
      // Verificar se já existe um valor com este ID
      const index = this.selectedMapValues.findIndex(valor => valor.id === id);
      
      if (index === -1) {
        // Se não existe, adiciona
        this.selectedMapValues.push(responseComId);
      } else {
        // Se existe, atualiza
        this.selectedMapValues[index] = responseComId;
      }
      
      // Atualizar o BehaviorSubject com os novos valores
      this.mapasService.updateMapValues(this.selectedMapValues);
    });
  }

  clearSelections() {
    this.mapasResultados = [];
    this.selectedCategorias = [];
    this.selectedMembers = [];
    this.selectedMapsIDS = [];
    this.mapasResultadosGrouped = [];
    this.modelosDisponiveis = [];
    this.rodadasDisponiveis = [];
    this.gruposDisponiveis = [];
    this.viesesDisponiveis = [];
    this.membrosDisponiveis = [];
    this.selectedDates = [];
  }
}