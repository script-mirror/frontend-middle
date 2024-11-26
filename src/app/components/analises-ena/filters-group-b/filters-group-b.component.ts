import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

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
    CommonModule
  ],
  templateUrl: './filters-group-b.component.html',
  styleUrls: ['./filters-group-b.component.css']
})
export class FiltersGroupBComponent {
  modelos: Option[] = [
    // Fazer requisição dos modelos do dia selecionado
  ];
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

  constructor() { }

  ngOnInit(): void {
  }
}
