import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterEnaComponent } from '../../../components/analises-ena/filter-ena/filter-ena.component';
import {FilterPrevsComponent} from '../../../components/analises-ena/filter-prevs/filter-prevs.component';

@Component({
  selector: 'app-analises-ena',
  standalone: true,
  imports: [FormsModule, FilterEnaComponent, FilterPrevsComponent],
  templateUrl: './analises-ena.component.html',
  styleUrls: ['./analises-ena.component.css']
})
export class AnalisesEnaComponent {
  analiseSelecionada: string[];
  enasSelecionadas: string[];
  prevModelsSelecionados: [];

  constructor() {
    this.analiseSelecionada = ['ena'];
    this.enasSelecionadas = [];
    this.prevModelsSelecionados = [];
  }

  onEnasSelecionadasChange(enas: string[]) {
    this.enasSelecionadas = enas;
  }
}
