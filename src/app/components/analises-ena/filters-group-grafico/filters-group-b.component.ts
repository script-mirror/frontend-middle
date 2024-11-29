import { Component, NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { NgxMultipleDatesModule, DateClass, DateRemoveEvent } from 'ngx-multiple-dates';


interface Option {
  value: string;
  viewValue: string;
}


@Component({
  selector: 'app-filters-group-b',
  standalone: true,
  imports: [
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSlideToggleModule,
    CommonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    NgxMultipleDatesModule,
    FormsModule
  ],
  templateUrl: './filters-group-b.component.html',
  styleUrls: ['./filters-group-b.component.css']
})
export class FiltersGroupBComponent {
  fontes: Option[] = [
    { value: 'ena', viewValue: 'Ambas' },
    { value: 'VNA', viewValue: 'VNA' },
    { value: 'sager-ena', viewValue: 'PREVS' },
  ]

  medidas: Option[] = [
    { value: 'mlt', viewValue: '%MLT' },
    { value: 'mwmed', viewValue: 'MWmed' }
  ];
  
  decks: Option[] = [

  ];

  bases: Option[] = [
    { value: 'ena', viewValue: 'Semanal' },
    { value: 'mensal', viewValue: 'Mensal'}
  ];
    
  agrupamentos: Option[] = [
    { value: 'bacias', viewValue: 'Bacias' },
    { value: 'submercados', viewValue: 'Submercados' },
    { value: 'ree', viewValue: 'REE' },
  ];

  agrupamentosDisponiveis: Option[] = [
    // Adicione os valores apropriados aqui
  ];
  
  modelosAcomph: Option[] = [
    { value: 'd0', viewValue: 'D-0' },
    { value: 'd1', viewValue: 'D-1' },
    { value: 'd2', viewValue: 'D-2' },
  ];

  datasAnaliseAcomph: Date[] = [];

  constructor() { }

  ngOnInit(): void {
  }

  onDatesChange(event: any): void {
    this.datasAnaliseAcomph = event.value;
  }

  public dateRemoved(date: DateRemoveEvent<Date>): void {
                                                                                                  console.log('removed', date);
    }
  }

