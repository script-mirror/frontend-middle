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
    ReactiveFormsModule, // Adicione esta linha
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
    
    if (!event || event.length === 0) {
      this.modelosDisponiveis = [];
      this.mapasControl.reset(); 
      return;
    }

    const formattedDates = this.datasEscolhidas.map(date => 
      new Date(date).toISOString().split('T')[0]
    );
    
    this.mapasService.findModelsByDataRodada(formattedDates).subscribe(response => {
      this.modelosDisponiveis = this.fillSelect(response);
      console.log('Modelos Disponíveis atualizados: ', this.modelosDisponiveis);
    });
  }

  fillSelect(response: any[]) {
    const groupedByDate = response.reduce((acc, item) => {
      const date = item.dataRodada.split('T')[0];
      if (!acc[date]) {
        acc[date] = {
          dataRodada: date,
          modelosDisponiveis: []
        };
      }
      acc[date].modelosDisponiveis.push(item.modelo);
      return acc;
    }, {});

    return Object.values(groupedByDate);
  }
}