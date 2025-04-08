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

  fontes: Option[] = [];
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
  agrupamentosDisponiveis: Option[] = [];
  datasAnaliseAcomph: Date[] = [];
  mapValues: any[] = [];

  selectedFonte!: string;
  selectedBase: string = 'diario';
  selectedMedida: string = 'padrao';
  selectedAgrupamento!: string;
  selectedAgrupamentoDisponivel!: string;

  constructor() {}

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mapasEscolhidos']) {
      const mapas = changes['mapasEscolhidos'].currentValue;
      if (mapas && mapas.length > 0) {
        this.preencherOpcoesFiltros(mapas);
      } else {
        this.limparFiltros();
      }
    }
  }

  private preencherOpcoesFiltros(mapas: Map[]): void {
    const medidasSet = new Set<string>();
    const agrupamentosSet = new Set<string>();

    mapas.forEach((mapa) => {
      if (mapa.measuringUnit) {
        medidasSet.add(mapa.measuringUnit);
      }

      mapa.data.forEach((item: MapaContent) => {
        if (item.agrupamento) {
          agrupamentosSet.add(item.agrupamento);
        }
      });
    });

    this.medidas = Array.from(medidasSet).map((medida) => ({
      value: medida.toLowerCase(),
      viewValue: medida === 'MLT' ? '%MLT' : medida,
    }));

    this.agrupamentos = Array.from(agrupamentosSet).map((ag) => ({
      value: ag.toLowerCase(),
      viewValue: ag.charAt(0).toUpperCase() + ag.slice(1),
    }));

    if (this.medidas.length > 0) {
      this.selectedMedida = this.medidas[0].value;
    }
    if (this.agrupamentos.length > 0) {
      this.selectedAgrupamento = this.agrupamentos[0].value;
      this.atualizarAgrupamentosDisponiveis();
    }
  }

  private limparFiltros(): void {
    this.agrupamentos = [];
    this.agrupamentosDisponiveis = [];

    this.selectedAgrupamento = '';
    this.selectedAgrupamentoDisponivel = '';
  }

  onDatesChange(event: any): void {
    this.datasAnaliseAcomph = event.value;
  }

  onAgrupamentosChange(event: any): void {
    this.selectedAgrupamento = event.value;
    this.atualizarAgrupamentosDisponiveis();
  }

  private atualizarAgrupamentosDisponiveis(): void {
    if (!this.selectedAgrupamento || !this.mapasEscolhidos.length) return;

    const agrupamentos = new Set<string>();

    this.mapasEscolhidos.forEach((mapa) => {
      mapa.data.forEach((item: MapaContent) => {
        if (
          item.agrupamento.toLowerCase() ===
          this.selectedAgrupamento.toLowerCase()
        ) {
          item.valoresMapa.forEach((valor: ValorMapa) => {
            agrupamentos.add(valor.valorAgrupamento.trim());
          });
        }
      });
    });

    this.agrupamentosDisponiveis = Array.from(agrupamentos).map((valor) => ({
      value: valor,
      viewValue: valor,
    }));

    if (this.agrupamentosDisponiveis.length > 0) {
      this.selectedAgrupamentoDisponivel =
        this.agrupamentosDisponiveis[0].value;
    }
  }

  plotGraph(): void {
    if (!this.mapasEscolhidos || this.mapasEscolhidos.length === 0) {
      console.warn('Nenhum mapa disponível para plotar');
      return;
    }

    if (!this.selectedAgrupamento && this.agrupamentos.length > 0) {
      this.selectedAgrupamento = this.agrupamentos[0].value;
      this.atualizarAgrupamentosDisponiveis();
    }

    this.processAndEmitData();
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
              valor.valorAgrupamento.trim() ===
              this.selectedAgrupamentoDisponivel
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

  private agruparDadosPorPeriodo(dados: any[], base: string): any[] {
    if (!dados || dados.length === 0) return [];

    const dadosAgrupados = new Map<string, DadoAgregado>();

    dados.forEach((item) => {
      const data = new Date(item.dataReferente);
      let chave: string;

      switch (base) {
        case 'mensal':
          chave = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(
            2,
            '0'
          )}`;
          break;
        case 'semanal':
          const primeiroDiaSemana = new Date(data);
          primeiroDiaSemana.setDate(data.getDate() - ((data.getDay() + 6) % 7));
          chave = primeiroDiaSemana.toISOString().split('T')[0];
          break;
        default: // diário
          chave = data.toISOString().split('T')[0];
      }

      if (!dadosAgrupados.has(chave)) {
        dadosAgrupados.set(chave, { data: chave, valor: 0, count: 0 });
      }

      const agregado = dadosAgrupados.get(chave)!;
      agregado.valor += item.valor;
      agregado.count += 1;
    });

    return Array.from(dadosAgrupados.values())
      .map(({ data, valor, count }) => ({
        data,
        valor: valor / count,
      }))
      .sort((a, b) => a.data.localeCompare(b.data));
  }
}
