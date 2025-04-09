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
      console.log('mapasEscolhidos changed:', mapas?.length || 0, 'mapas');

      // Ativa loading quando recebe novos mapas
      if (mapas && Array.isArray(mapas) && mapas.length > 0) {
        this.isLoading = true;
        console.log('Preenchendo filtros com', mapas.length, 'mapas');

        // Adiciona timeout para dar tempo ao processamento
        setTimeout(() => {
          this.preencherFiltroAgrupamentos(mapas);
          this.isLoading = false;
        }, 0);
      } else {
        console.log('Limpando filtros');
        this.limparFiltros();
      }
    }
  }

  private preencherFiltroAgrupamentos(mapas: Map[]): void {
    console.log(
      'Iniciando preenchimento de agrupamentos com',
      mapas.length,
      'mapas'
    );
    const agrupamentosSet = new Set<string>();

    // Make sure we handle empty or invalid map data
    mapas.forEach((mapa, index) => {
      if (mapa && mapa.data && Array.isArray(mapa.data)) {
        console.log(`Mapa ${index} tem ${mapa.data.length} itens de data`);
        mapa.data.forEach((item: MapaContent) => {
          if (item && item.agrupamento) {
            agrupamentosSet.add(item.agrupamento);
          }
        });
      } else {
        console.warn(`Mapa ${index} não possui estrutura de dados válida`);
      }
    });

    console.log('Agrupamentos encontrados:', agrupamentosSet.size);

    this.agrupamentos = Array.from(agrupamentosSet).map((ag) => ({
      value: ag.toLowerCase(),
      viewValue: ag.charAt(0).toUpperCase() + ag.slice(1),
    }));

    console.log('Agrupamentos processados:', this.agrupamentos.length);

    if (this.agrupamentos.length > 0) {
      this.selectedAgrupamento = this.agrupamentos[0].value;
      console.log('Selecionando agrupamento:', this.selectedAgrupamento);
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

    console.log(
      'Atualizando valores para agrupamento:',
      this.selectedAgrupamento
    );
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

    console.log('Valores de agrupamento encontrados:', agrupamentoValores.size);

    this.agrupamentoValores = Array.from(agrupamentoValores).map((valor) => ({
      value: valor,
      viewValue: valor,
    }));

    console.log(
      'Valores de agrupamento processados:',
      this.agrupamentoValores.length
    );

    if (this.agrupamentoValores.length > 0) {
      this.selectedAgrupamentoValor = this.agrupamentoValores[0].value;
      console.log(
        'Selecionando valor de agrupamento:',
        this.selectedAgrupamentoValor
      );
    } else {
      console.warn('Nenhum valor de agrupamento disponível para seleção');
    }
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

    this.isLoading = true;
    setTimeout(() => {
      this.processAndEmitData();
      this.isLoading = false;
    }, 0);
  }

  private processAndEmitData() {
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
            (valor: ValorMapa) =>
              valor.valorAgrupamento.trim() === this.selectedAgrupamentoValor
          );
        });

        return mapaProcessado;
      })
      .filter(
        (mapa) =>
          mapa.data.length > 0 &&
          mapa.data.some((item) => item.valoresMapa.length > 0)
      );

    this.mapasFiltradosPeloUsuario.emit(dadosProcessados);
  }
}
