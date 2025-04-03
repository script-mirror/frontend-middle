import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMultipleDatesModule } from 'ngx-multiple-dates';
import { MaterialModule } from '../../../../modules/material.module';
import { MapasService } from '../../../../services/ENA/mapas.service';
import { MatButtonModule } from '@angular/material/button';
import { dadosGrafico } from '../group-selecao-mapas/group-selecao-mapas.component';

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
export interface SerieProcessada {
  nome: string;
  dados: DadoProcessado[];
  measuringUnit: string;
  mapType: string;
}

export interface dadosGraficoAgrupado {
  nome: string;
  dados: DadoProcessado[];
  measuringUnit: string;
  graphColor: string;
  mapType: string;
  agrupamentoSelecionado: string;
  valorAgrupamentoSelecionado: string;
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
  templateUrl: './group-filter-mapas.component.html',
  styleUrls: ['./group-filter-mapas.component.css'],
})
export class GroupFilterMapasComponent implements OnInit {
  @Output() dadosGrafico = new EventEmitter<any>();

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

  constructor(private mapasService: MapasService) {}

  ngOnInit(): void {
    this.mapasService.mapValues$.subscribe((values) => {
      this.mapValues = values;
      if (values.length > 0) {
        this.preencherOpcoesFiltros(values);
      } else {
        this.limparFiltros();
      }
    });
  }

  private preencherOpcoesFiltros(mapas: any[]): void {
    const medidasSet = new Set<string>();
    const agrupamentosSet = new Set<string>();

    mapas.forEach((mapa) => {
      mapa.data?.forEach((item: any) => {
        if (item.unidade) {
          medidasSet.add(item.unidade);
        }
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

    // Define valores iniciais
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
    if (!this.selectedAgrupamento || !this.mapValues.length) return;

    const agrupamentos = new Set<string>();

    this.mapValues.forEach((mapa) => {
      mapa.data.forEach((item: any) => {
        if (
          item.agrupamento.toLowerCase() ===
          this.selectedAgrupamento.toLowerCase()
        ) {
          item.valoresMapa.forEach((valor: any) => {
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
    if (!this.mapValues || this.mapValues.length === 0) {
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
    const dadosProcessados: dadosGraficoAgrupado[] = this.mapValues
      .map((mapa) => {

        const valoresFiltradosPorAgrupamentoSelecionado = mapa.data.filter(
          (item: any) =>
            item.agrupamento.toLowerCase() ===
            this.selectedAgrupamento.toLowerCase()
        );

        const valoresFiltradosPorValorAgrupamentoSelecionado = valoresFiltradosPorAgrupamentoSelecionado.flatMap((item: any) =>
          item.valoresMapa.filter(
            (valor: any) =>
              valor.valorAgrupamento.trim() === this.selectedAgrupamentoDisponivel
          )
        );

        const dadosAgrupados = this.agruparDadosPorPeriodo(
          valoresFiltradosPorValorAgrupamentoSelecionado.map(
            (valor: { dataReferente: any; valor: number }) => ({
              dataReferente: valor.dataReferente,
              valor:
                this.selectedMedida === 'mlt' ? valor.valor * 100 : valor.valor, //Aplicar lógica do cálculo do MLT
              agrupamento: this.selectedAgrupamento,
              valorAgrupamento: this.selectedAgrupamentoDisponivel,
            })
          ),
          this.selectedBase
        );

        return {
          nome: mapa.mapName,
          dados: dadosAgrupados,
          measuringUnit: mapa.measuringUnit,
          graphColor: mapa.color,
          mapType: mapa.mapType,
          agrupamentoSelecionado: this.selectedAgrupamento,
          valorAgrupamentoSelecionado: this.selectedAgrupamentoDisponivel
        };
      })
      .filter((serie) => serie.dados.length > 0);

    this.dadosGrafico.emit(dadosProcessados);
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
