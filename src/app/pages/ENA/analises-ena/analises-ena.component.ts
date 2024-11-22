import { Component } from '@angular/core';
import { FiltersGroupAComponent } from '../../../components/analises-ena/filters-group-a/filters-group-a.component';
import { GraficoEnaComponent } from '../../../components/analises-ena/grafico-ena/grafico-ena.component';

@Component({
  selector: 'app-analises-ena',
  standalone: true,
  imports: [
    FiltersGroupAComponent,
    GraficoEnaComponent
  ],
  templateUrl: './analises-ena.component.html',
  styleUrl: './analises-ena.component.css'
})
export class AnalisesEnaComponent {

}
