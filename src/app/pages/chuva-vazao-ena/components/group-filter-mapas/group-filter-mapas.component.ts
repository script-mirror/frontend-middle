import {
  Component,
  Output,
  EventEmitter,
  OnInit,
  CUSTOM_ELEMENTS_SCHEMA,
  Input,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMultipleDatesModule } from 'ngx-multiple-dates';
import { MaterialModule } from '../../../../modules/material.module';
import { MapasService } from '../../../../services/ENA/mapas.service';
import { MatButtonModule } from '@angular/material/button';
import type {
  Map,
  ValorMapa,
  MapaContent,
} from '../../../../services/ENA/mapas.service';

interface Option {
  value: string;
  viewValue: string;
}

interface DadoAgregado {
  data: string;
  valor: number;
  count: number;
}

export interface DadoProcessado {
  data: string;
  valor: number;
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
    MatButtonModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],

  templateUrl: './group-filter-mapas.component.html',
  styleUrls: ['./group-filter-mapas.component.css'],
})
export class GroupFilterMapasComponent implements OnInit, OnChanges {
  @Output() mapasFiltradosPeloUsuario = new EventEmitter<any>();
  @Input() mapasEscolhidos: Map[] = [];

  // Filtros:
  bases: Option[] = [
    { value: 'diario', viewValue: 'Diário' },
    { value: 'semanal', viewValue: 'Semanal' },
    { value: 'mensal', viewValue: 'Mensal' },
  ];
  medidas: Option[] = [
    { value: 'padrao', viewValue: 'Padrão' },
    { value: 'MLT', viewValue: 'MLT' },
  ];
  agrupamentos: Option[] = [];
  agrupamentoValores: Option[] = [];
  datasAnaliseAcomph: Date[] = [];

  mapValues: any[] = [];

  selectedBase: string = 'diario';
  selectedMedida: string = 'padrao';
  selectedAgrupamento!: string;
  selectedAgrupamentoValor!: string;

  // Adicionar variável de loading
  isLoading: boolean = false;

  // Novo: array para armazenar valores de agrupamento selecionados
  selectedAgrupamentoValores: string[] = []; // Changed to array for multi-select

  constructor() {}

  ngOnInit(): void {
    // Initialize filters if mapas are already available when component initializes
    if (this.mapasEscolhidos && this.mapasEscolhidos.length > 0) {
      this.preencherFiltroAgrupamentos(this.mapasEscolhidos);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mapasEscolhidos']) {
      const mapas = changes['mapasEscolhidos'].currentValue;

      // Ativa loading quando recebe novos mapas
      if (mapas && Array.isArray(mapas) && mapas.length > 0) {
        this.isLoading = true;

        // Adiciona timeout para dar tempo ao processamento
        setTimeout(() => {
          this.preencherFiltroAgrupamentos(mapas);
          this.isLoading = false;
        }, 0);
      } else {
        this.limparFiltros();
      }
    }
  }

  private preencherFiltroAgrupamentos(mapas: Map[]): void {
    const agrupamentosSet = new Set<string>();

    // Make sure we handle empty or invalid map data
    mapas.forEach((mapa, index) => {
      if (mapa && mapa.data && Array.isArray(mapa.data)) {
        mapa.data.forEach((item: MapaContent) => {
          if (item && item.agrupamento) {
            agrupamentosSet.add(item.agrupamento);
          }
        });
      } else {
        console.warn(`Mapa ${index} não possui estrutura de dados válida`);
      }
    });


    this.agrupamentos = Array.from(agrupamentosSet).map((ag) => ({
      value: ag.toLowerCase(),
      viewValue: ag.charAt(0).toUpperCase() + ag.slice(1),
    }));


    if (this.agrupamentos.length > 0) {
      this.selectedAgrupamento = this.agrupamentos[0].value;
      this.atualizarAgrupamentoValores();
    } else {
      console.warn('Nenhum agrupamento disponível para seleção');
    }
  }

  private limparFiltros(): void {
    this.agrupamentos = [];
    this.agrupamentoValores = [];

    this.selectedAgrupamento = '';
    this.selectedAgrupamentoValor = '';
  }

  onDatesChange(event: any): void {
    this.datasAnaliseAcomph = event.value;
  }

  onAgrupamentosChange(event: any): void {
    this.selectedAgrupamento = event.value;
    this.atualizarAgrupamentoValores();
  }

  private atualizarAgrupamentoValores(): void {
    if (!this.selectedAgrupamento || !this.mapasEscolhidos.length) {
      console.warn(
        'Não é possível atualizar valores de agrupamento: agrupamento não selecionado ou mapas não disponíveis'
      );
      return;
    }

    const agrupamentoValores = new Set<string>();

    this.mapasEscolhidos.forEach((mapa, index) => {
      if (!mapa.data) {
        console.warn(`Mapa ${index} não possui dados válidos`);
        return;
      }

      mapa.data.forEach((item: MapaContent) => {
        if (
          item.agrupamento &&
          item.agrupamento.toLowerCase() ===
            this.selectedAgrupamento.toLowerCase()
        ) {
          item.valoresMapa.forEach((valor: ValorMapa) => {
            if (valor.valorAgrupamento) {
              agrupamentoValores.add(valor.valorAgrupamento.trim());
            }
          });
        }
      });
    });


    this.agrupamentoValores = Array.from(agrupamentoValores).map((valor) => ({
      value: valor,
      viewValue: valor,
    }));


    // Reset selection when agrupamento changes
    this.selectedAgrupamentoValores = [];
  }

  plotGraph(): void {
    if (!this.mapasEscolhidos || this.mapasEscolhidos.length === 0) {
      console.warn('Nenhum mapa disponível para plotar');
      return;
    }

    if (!this.selectedAgrupamento && this.agrupamentos.length > 0) {
      this.selectedAgrupamento = this.agrupamentos[0].value;
      this.atualizarAgrupamentoValores();
    }

    // If no agrupamento valores are selected, select all
    if (
      this.selectedAgrupamentoValores.length === 0 &&
      this.agrupamentoValores.length > 0
    ) {
      this.selectedAgrupamentoValores = this.agrupamentoValores.map(
        (item) => item.value
      );
    }

    this.isLoading = true;
    setTimeout(() => {
      this.processAndEmitData();
      this.isLoading = false;
    }, 0);
  }

  private processAndEmitData() {
    // Create an array of chart data, one for each selected agrupamento valor
    const chartsData = this.selectedAgrupamentoValores
      .map((agrupamentoValor) => {
        const dadosProcessados: Map[] = this.mapasEscolhidos
          .map((mapa) => {
            // Clone the map to avoid modifying the original input
            const mapaProcessado: Map = JSON.parse(JSON.stringify(mapa));

            // Filter data to only include items with the selected agrupamento
            mapaProcessado.data = mapaProcessado.data.filter(
              (item: MapaContent) =>
                item.agrupamento.toLowerCase() ===
                this.selectedAgrupamento.toLowerCase()
            );

            // For each filtered item, filter the valoresMapa to only include values with the selected agrupamento
            mapaProcessado.data.forEach((item: MapaContent) => {
              item.valoresMapa = item.valoresMapa.filter(
                (valor: ValorMapa) => valor.valorAgrupamento.trim() === agrupamentoValor
              );
            });

            return mapaProcessado;
          })
          .filter(
            (mapa) =>
              mapa.data.length > 0 &&
              mapa.data.some((item) => item.valoresMapa.length > 0)
          );

        return {
          agrupamentoValor,
          dadosGrafico: dadosProcessados,
        };
      })
      .filter((chart) => chart.dadosGrafico.length > 0);

    this.mapasFiltradosPeloUsuario.emit(chartsData);
  }
}
