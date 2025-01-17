import { Component, Output, EventEmitter, NgModule, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMultipleDatesModule} from 'ngx-multiple-dates';
import { MaterialModule } from '../../../modules/material.module';
import { MapasService } from '../../../services/ENA/mapas.service';
import { MatButtonModule } from '@angular/material/button';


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
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule
  ],
  templateUrl: './group-filter-mapas.component.html',
  styleUrls: ['./group-filter-mapas.component.css'],
})


export class GroupFilterMapasComponent implements OnInit {

  @Output() filtrosSelecionados = new EventEmitter<any>();
  @Output() dadosGrafico = new EventEmitter<any>();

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

  mapValues: any[] = [];

  selectedFonte!: string;
  selectedBase!: string;
  selectedMedida!: string;
  selectedAgrupamento!: string;
  selectedAgrupamentoDisponivel!: string;

  constructor(private mapasService: MapasService) { }

  ngOnInit(): void {
    this.mapasService.mapValues$.subscribe(values => {
      this.mapValues = values;
    });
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

  plotGraph() {
    console.log('Método plotGraph chamado');

    if (!this.mapValues || this.mapValues.length === 0) {
      alert('Preencha os filtros e selecione os mapas');
      return;
    }

    console.log('mapValues:', this.mapValues);
    const dadosProcessados = this.mapValues.map(mapa => {
      return {
        nome: mapa.mapName,
        dados: mapa.data[0].valoresMapa.map((item: any, index: number) => {
          let dataFormatada = '';
          try {
            if (item.dataReferente) {
              dataFormatada = item.dataReferente.substring(0, 10); // Pega apenas YYYY-MM-DD
            }
          } catch (e) {
            console.error('Erro ao processar data:', e);
          }

          // Calcula a média dos valores para cada data
          const somaValores = mapa.data.reduce((sum: number, dataItem: any) => {
            return sum + dataItem.valoresMapa[index].valor;
          }, 0);
          const mediaValor = somaValores / mapa.data.length;

          return {
            data: dataFormatada || item.dataReferente?.substring(0, 10) || '',
            valor: mediaValor
          };
        })
      };
    });

    console.log('Dados processados:', dadosProcessados);
    this.dadosGrafico.emit(dadosProcessados);
  }


}

