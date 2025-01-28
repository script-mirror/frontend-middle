import { Component, NgModule, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../modules/material.module';
import { NgxMultipleDatesModule, DateClass, DateRemoveEvent } from 'ngx-multiple-dates';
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
    GroupFilterMapasComponent
  ],
  templateUrl: './group-selecao-mapas.component.html',
  styleUrls: ['./group-selecao-mapas.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class GroupSelecaoMapasComponent implements OnInit {
  selectedDates: string[] = [];
  selectedModels: any[] = [];
  selectedCategorias: any = {
    rodadasSelecionadas: [],
    gruposSelecionados: [],
    viesesSelecionados: []
  };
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

  ngOnInit() {}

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
      this.mapasResultadosGrouped = [];
      return;
    }
 
    this.mapasService.findModelsByDataRodada(formattedDates).subscribe(response => {
      this.fillSelectModelos(response);
      this.fillOtherSelects(this.modelosDisponiveis.flatMap(group => group.modelosDisponiveis));
      this.fillMapasDisponiveis();
    });
  }

  fillSelectModelos(response: any) {
    this.modelosDisponiveis = [];

    console.log('response da função fillSelectModelos: ', response);

    const groupedModelos = response.reduce((acc: any, curr: any) => {
      const dataRodada = curr.dataRodada.split('T')[0];
      if (!acc[dataRodada]) {
        acc[dataRodada] = { dataRodada, modelosDisponiveis: [], mapasDisponiveis: [] };
      }
      acc[dataRodada].modelosDisponiveis.push(`${curr.modelo}-${dataRodada.replace(/-/g, '').substring(2)}`);
      acc[dataRodada].mapasDisponiveis.push(...curr.mapasDisponiveis);

      return acc;
    }, {});

    console.log('groupedModelos: ', groupedModelos);

    this.modelosDisponiveis = Object.values(groupedModelos);

    console.log('this.modelosDisponiveis: ', this.modelosDisponiveis);
  }

  onModelsChange(event: any) {
    this.selectedModels = event.value;
    this.fillMapasDisponiveis(); 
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
            const viezLabel = mapa.viez ? 'Com remoção de viés (Original)' : 'Sem remoção de viés (Com viés)';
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

  fillMapasDisponiveis(): void {
    const filteredMapas = this.modelosDisponiveis.reduce((acc: any[], group: any) => {
      group.mapasDisponiveis.forEach((mapa: any) => {
        const matchesModel = this.selectedModels.includes(`${mapa.modelo}-${group.dataRodada.replace(/-/g, '').substring(2)}`) || this.selectedModels.length === 0;
        const matchesRodada = this.selectedCategorias.rodadasSelecionadas && (this.selectedCategorias.rodadasSelecionadas.includes(mapa.rodada) || this.selectedCategorias.rodadasSelecionadas.length === 0);
        const matchesGrupo = this.selectedCategorias.gruposSelecionados && (this.selectedCategorias.gruposSelecionados.includes(mapa.grupo) || this.selectedCategorias.gruposSelecionados.length === 0);
        const matchesViez = this.selectedCategorias.viesesSelecionados && (this.selectedCategorias.viesesSelecionados.includes(mapa.viez ? 'Com remoção de viés (Original)' : 'Sem remoção de viés (Com viés)') || this.selectedCategorias.viesesSelecionados.length === 0);
        const matchesMembro = this.selectedMembers.includes(mapa.membro) || this.selectedMembers.length === 0;
  
        if (matchesModel && matchesRodada && matchesGrupo && matchesViez && matchesMembro) {
          acc.push(mapa);
        }
      });
      return acc;
    }, []);
  
    console.log('filteredMapas: ', filteredMapas);
  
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

  onCategoriasChange(event: any): void {
    // Reset selectedCategorias
    this.selectedCategorias = {
      rodadasSelecionadas: [],
      gruposSelecionados: [],
      viesesSelecionados: []
    };
  
    // Process each selected value
    event.value.forEach((item: any) => {
      switch (item.type) {
        case 'rodada':
          this.selectedCategorias.rodadasSelecionadas.push(item.value);
          break;
        case 'grupo':
          this.selectedCategorias.gruposSelecionados.push(item.value);
          break;
        case 'vies':
          this.selectedCategorias.viesesSelecionados.push(item.value);
          break;
      }
    });
  
    console.log('selectedCategorias: ', this.selectedCategorias);
    this.fillMapasDisponiveis();
  }

  onMembersChange(event: any): void {
    this.selectedMembers = event.value || [];
    this.fillMapasDisponiveis();
  }

  onMapsResultsChange(event: any): void {
    const novosMapsIDs = event.value || [];
    
    if (novosMapsIDs.length < this.selectedMapsIDS.length) {
      this.selectedMapValues = this.selectedMapValues.filter(valor => 
        novosMapsIDs.includes(valor.id)
      );
      this.mapasService.updateMapValues(this.selectedMapValues);
    }

    this.selectedMapsIDS = novosMapsIDs;

    const novosMapas = this.selectedMapsIDS.filter(id => !this.mapasSolicitados.has(id));
    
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
      
      const index = this.selectedMapValues.findIndex(valor => valor.id === id);
      
      if (index === -1) {
        this.selectedMapValues.push(responseComId);
      } else {
        this.selectedMapValues[index] = responseComId;
      }
      
      this.mapasService.updateMapValues(this.selectedMapValues);
    });
  }

  clearSelections() {
    this.mapasResultados = [];
    this.selectedCategorias = {
      rodadasSelecionadas: [],
      gruposSelecionados: [],
      viesesSelecionados: []
    };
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