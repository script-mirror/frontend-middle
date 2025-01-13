import { Component, NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../modules/material.module';
import { NgxMultipleDatesModule, DateClass, DateRemoveEvent } from 'ngx-multiple-dates';
import { NestedSelectComponent } from '../nested-select/nested-select.component';
import { MapasService } from '../../../services/ENA/mapas.service';
import { HttpClientModule, HttpClient } from '@angular/common/http';

interface MapGroup {
  date: string;
  options: { value: string; viewValue: string }[];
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
    HttpClientModule
  ],
  templateUrl: './group-selecao-mapas.component.html',
  styleUrl: './group-selecao-mapas.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class GroupSelecaoMapasComponent {
  datasEscolhidas: string[] = [];
  modelosDisponiveis: any[] = [];
  membrosDisponiveis: any[] = [];
  mapasDisponiveisFiltrados: any[] = [];
  mapasControl = new FormControl();

  constructor(private mapasService: MapasService) {}

  onDatesChange(event: any): void {
    this.datasEscolhidas = event; 
  }
  
  onDatePickerClosed() {
    const formattedDates = this.datasEscolhidas.map(date => new Date(date).toISOString().split('T')[0]);
    console.log('Datas Escolhidas: ', formattedDates);
    this.mapasService.findModelsByDataRodada(formattedDates).subscribe(response => {
      this.fillSelect(response);
    });
  }
  

  fillSelect(response: any) {
    const groupedModelos = response.reduce((acc: any, curr: any) => {
      const dataRodada = curr.dataRodada.split('T')[0]; // Extrair apenas a data
      if (!acc[dataRodada]) {
        acc[dataRodada] = { dataRodada, modelosDisponiveis: [] };
      }
      acc[dataRodada].modelosDisponiveis.push(curr.modelo);
      return acc;
    }, {});
  
    this.modelosDisponiveis = Object.values(groupedModelos);
  }
}