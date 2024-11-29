import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FiltersGroupAComponent } from '../../../components/analises-ena/filters-group-mapas/filters-group-a.component';
import { GraficoEnaComponent } from '../../../components/analises-ena/grafico-ena/grafico-ena.component';
import { FiltersGroupBComponent } from '../../../components/analises-ena/filters-group-grafico/filters-group-b.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';




@Component({
  selector: 'app-analises-ena',
  standalone: true,
  imports: [
    FiltersGroupAComponent,
    GraficoEnaComponent,
    FiltersGroupBComponent,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    CommonModule
  ],
  templateUrl: './analises-ena.component.html',
  styleUrl: './analises-ena.component.css'
})
export class AnalisesEnaComponent {
  showParameters: boolean = true;

  toggleParameters() {
    this.showParameters = !this.showParameters;
  }
}
