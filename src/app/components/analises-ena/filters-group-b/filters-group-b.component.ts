import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';



@Component({
  selector: 'app-filters-group-b',
  standalone: true,
  imports: [
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSlideToggleModule
  ],
  templateUrl: './filters-group-b.component.html',
  styleUrl: './filters-group-b.component.css'
})
export class FiltersGroupBComponent {
  modelos = [
    // Fazer requisição dos modelos do dia selecionado
  ];
  medidas = [
    { value: 'mlt', viewValue: '%MLT' },
    { value: 'mwmed', viewValue: 'MWmed' }
  ];
  agrupamentos = [
    { value: 'bacias', viewValue: 'Bacias' },
    { value: 'submercados', viewValue: 'Submercados' },
    { value: 'ree', viewValue: 'REE' },
  ];
  modelosAcomph = [
    { value: 'd0', viewValue: 'D-0' },
    { value: 'd1', viewValue: 'D-1' },
    { value: 'd2', viewValue: 'D-2' },
  ];
}
