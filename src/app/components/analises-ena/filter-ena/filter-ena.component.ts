import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-filter-ena',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './filter-ena.component.html',
  styleUrl: './filter-ena.component.css'
})


export class FilterEnaComponent {
  enaModels: any[] = []; // Inicialize com os dados apropriados
  acomphOptions: string[] = ['D-1', 'D-2', 'D-3']; // Exemplo de opções
  granularidadeOption: string;

  constructor() {
    this.granularidadeOption = 'D-1';
  }

  adicionarEna() {
    // Lógica para adicionar um novo ENA
    this.enaModels.push({});
  }
}
