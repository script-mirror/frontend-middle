import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterEnaComponent } from '../../../components/analises-ena/filter-ena/filter-ena.component';


@Component({
  selector: 'app-analises-ena',
  standalone: true,
  imports: [FormsModule, FilterEnaComponent],
  templateUrl: './analises-ena.component.html',
  styleUrl: './analises-ena.component.css'
})


export class AnalisesEnaComponent {
    analiseSelecionada: string[];

    constructor() {
        this.analiseSelecionada = ['ena'];
    }
}
