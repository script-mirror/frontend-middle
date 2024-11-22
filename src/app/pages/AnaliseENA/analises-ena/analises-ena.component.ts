import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { FilterEnaComponent } from '../../../components/analises-ena/filter-ena/filter-ena.component';
import { FilterPrevsComponent } from '../../../components/analises-ena/filter-prevs/filter-prevs.component';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FilterGroupsComponent } from '../../../components/analises-ena/filter-groups/filter-groups.component';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-analises-ena',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    FilterEnaComponent,
    FilterPrevsComponent,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatChipsModule,
    MatIconModule,
    MatCard, 
    MatCardHeader, 
    MatCardContent, 
    MatCardTitle,
    FilterGroupsComponent,
    MatButtonModule,
  ],
  templateUrl: './analises-ena.component.html',
  styleUrls: ['./analises-ena.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AnalisesEnaComponent {
  analiseSelecionada: string[] = [];
  enasSelecionadas: any[] = [];

  removeAnalise(analise: string): void {
    const index = this.analiseSelecionada.indexOf(analise);
    if (index >= 0) {
      this.analiseSelecionada.splice(index, 1);
    }
  }

  onEnasSelecionadasChange(event: any): void {
    this.enasSelecionadas = event;
  }
  
}