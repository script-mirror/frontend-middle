import { Component, NgModule, CUSTOM_ELEMENTS_SCHEMA, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../../modules/material.module';
import { NgxMultipleDatesModule, DateClass, DateRemoveEvent } from 'ngx-multiple-dates';
import { MapasService, Map } from '../../../../services/ENA/mapas.service';
import { GroupFilterMapasComponent } from '../group-filter-mapas/group-filter-mapas.component';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { group } from '@angular/animations';
import { Observable } from 'rxjs';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';

@Component({
  selector: 'app-group-selecao-rain-mapas',
  standalone: true,
  imports: [
      MaterialModule,
      CommonModule,
      NgxMultipleDatesModule,
      FormsModule,
      ReactiveFormsModule,
    ],
  templateUrl: './group-selecao-rain-mapas.component.html',
  styleUrl: './group-selecao-rain-mapas.component.css'
})
export class GroupSelecaoRainMapasComponent {

  constructor(private mapasService: MapasService) {}


  modelosDisponiveis: string[] = [];
  selectedModels: string[] = [];

  selectedDates: string[] = [];


  // Add these properties to your component class
  range = new FormGroup({
    start: new FormControl<Date | null>(null),
    end: new FormControl<Date | null>(null),
  });

// Add this method to handle range selection
  onDateRangeChange(event: MatDatepickerInputEvent<Date>) {
    if (this.range.value.start && this.range.value.end) {
      const start = new Date(this.range.value.start);
      const end = new Date(this.range.value.end);
      const dateArray: string[] = [];
      
      let currentDate = start;
      while (currentDate <= end) {
        dateArray.push(new Date(currentDate).toISOString());
        currentDate.setDate(currentDate.getDate() + 1);
      }
    
      // Merge with existing selections if needed
      this.selectedDates = [...new Set([...this.selectedDates, ...dateArray])];
      this.onDatePickerClosed();
      
      // Reset range after selection
      this.range.reset();
  }
}

onDatePickerClosed() {
  const formattedDates = this.selectedDates.map(date => {
    const d = new Date(date);
    d.setUTCHours(0, 0, 0, 0);
    return d.toISOString();
  });

  if (formattedDates.length === 0) {
    return;
  }
  console.log('formattedDates: ', formattedDates);
  this.mapasService.findAllMetadataByDataRodada(formattedDates).subscribe(response => {
    // this.fillSelects(response);
    // this.fillMapasDisponiveis();
  });
}

onModelsChange(event: any) {
  this.selectedModels = event.value;
  // this.clearMapasDisponiveisSelecionados(); 
  // this.fillMapasDisponiveis(); 
}

clearSelections(){
  
}
}
