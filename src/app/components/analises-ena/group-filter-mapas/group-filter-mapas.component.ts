import { Component, Output, EventEmitter, NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxMultipleDatesModule} from 'ngx-multiple-dates';
import { MaterialModule } from '../../../modules/material.module';
import { MapasService } from '../../../services/ENA/mapas.service';


interface Option {
  value: string;
  viewValue: string;
}


@Component({
  selector: 'app-group-filter-mapas',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    NgxMultipleDatesModule,
    FormsModule
  ],
  templateUrl: './group-filter-mapas.component.html',
  styleUrls: ['./group-filter-mapas.component.css'],
})


export class GroupFilterMapasComponent {

  @Output() filtrosSelecionados = new EventEmitter<any>();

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

  agrupamentosDisponiveis: Option[] = [];
  
  modelosAcomph: Option[] = [
    { value: 'd0', viewValue: 'D-0' },
    { value: 'd1', viewValue: 'D-1' },
    { value: 'd2', viewValue: 'D-2' },
  ];

  datasAnaliseAcomph: Date[] = [];

  constructor(private mapasService: MapasService) { }

  ngOnInit(): void {
  }

  onDatesChange(event: any): void {
    this.datasAnaliseAcomph = event.value;
  }

  onAgrupamentosChange(event: any): void {
    const value = event.value;
    if (value === 'bacias') {
      this.mapasService.getAgrupamentoBacias().subscribe(data => {
        this.agrupamentosDisponiveis = data;
      });
    } else if (value === 'submercados') {
      this.mapasService.getAgrupamentoSubmercados().subscribe(data => {
        this.agrupamentosDisponiveis = data;
      });
    } else if (value === 'ree') {
      this.mapasService.getAgrupamentosREE().subscribe(data => {
        this.agrupamentosDisponiveis = data;
      });
    }
  }

  selecaoValores() {
    const filtrosSelecionados = {
      fontes: this.fontes,
      medidas: this.medidas,
      decks: this.decks,
      bases: this.bases,
      agrupamentos: this.agrupamentos,
      modelosAcomph: this.modelosAcomph,
      datasAnaliseAcomph: this.datasAnaliseAcomph
    };
    this.filtrosSelecionados.emit(filtrosSelecionados);
  }

}

