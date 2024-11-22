import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule,  DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppDateAdapter, APP_DATE_FORMATS } from './date-format';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';



@Component({
  selector: 'app-filter-ena',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatInputModule,
    MatNativeDateModule,
    MatCard, 
    MatCardHeader,
    MatCardContent,
    MatCardTitle
  ],
  templateUrl: './filter-ena.component.html',
  styleUrls: ['./filter-ena.component.css'],
  providers: [
    { provide: DateAdapter, useClass: AppDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: APP_DATE_FORMATS },
    { provide: MAT_DATE_LOCALE, useValue: 'pt-BR' }
  ]
})


export class FilterEnaComponent {
  @Input() enasSelecionadas: string[] = [];
  @Output() enasSelecionadasChange = new EventEmitter<string[]>();

  enaModels: any[] = [
    {nome: 'Acomph (D-1)'},
    {nome: 'Acomph (D-2)'},
    {nome: 'Acomph (D-3)'},
    {nome: 'Acomph (D-4)'},
    {nome: 'Acomph (D-5)'}
  ]; 
  selectedEnaModels: any[] = [];
  dataInicial: Date | undefined;
  dataFinal: Date | undefined;

  

  adicionarEna() {
    this.enasSelecionadasChange.emit(this.enasSelecionadas);
  }
}
