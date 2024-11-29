import { Component, NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { NgxMultipleDatesModule, DateClass, DateRemoveEvent } from 'ngx-multiple-dates';
import { NestedSelectComponent } from '../nested-select/nested-select.component';

interface Option {
  value: string;
  viewValue: string;
}

@Component({
  selector: 'app-filters-group-a',
  standalone: true,
  imports: [
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatNativeDateModule,
    CommonModule,
    MatButtonModule,
    MatIconModule,
    NgxMultipleDatesModule,
    FormsModule,
    NestedSelectComponent
  ],
  templateUrl: './filters-group-a.component.html',
  styleUrl: './filters-group-a.component.css'
})
export class FiltersGroupAComponent {

  groupedMapas = [
    {
      value: 'group1',
      viewValue: 'CFS',
      children: [
        { value: 'cfs00', viewValue: '00' },
        { value: 'cfs01', viewValue: '01' }
      ]
    },
    {
      value: 'group2',
      viewValue: 'EC',
      children: [
        { value: 'ec00', viewValue: '00' },
        { value: 'ec01', viewValue: '01' }
      ]
    },
    {
      value: 'group2',
      viewValue: 'ETA',
    }
  ];

  datasEscolhidas: Date[] = [];

  groupedModelos = [
    {
      groupModelos: 'Data X',
      options: [
        { value: 'option1', viewValue: 'GFS_RZ_01' },
        { value: 'option2', viewValue: 'EC_ONS_06' }
      ]
    },
    {
      groupModelos: 'Data Y',
      options: [
        { value: 'option3', viewValue: 'ETA_RZ' },
        { value: 'option4', viewValue: 'GEFS_ONS_02' }
      ]
    }
    // Fazer requisição de acordo com os dias e parâmetros selecionados
  ];


  

  constructor() {}

  onDatesChange(event: any): void {
    this.datasEscolhidas = event.value;
  }

  public dateRemoved(date: DateRemoveEvent<Date>): void {
    console.log('removed', date);
  }
}
