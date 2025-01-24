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

interface Agrupamento {
  valorAgrupamento: string;
  tipo: string;
}

interface DadoAgregado {
  data: string;
  valor: number;
  count: number;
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
    { value: 'diario', viewValue: 'Diário' },
    { value: 'semanal', viewValue: 'Semanal' },
    { value: 'mensal', viewValue: 'Mensal'}
  ];

  agrupamentos: Option[] = [
    { value: 'bacia', viewValue: 'Bacias' },
    { value: 'submercado', viewValue: 'Submercados' },
    { value: 'ree', viewValue: 'REE' },
  ];

  agrupamentosDisponiveis: Option[] = [];
  private agrupamentosData: Agrupamento[] = [];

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

    this.mapasService.agrupamentos$.subscribe(agrupamentos => {
      this.agrupamentosData = agrupamentos;
    });
  }

  onDatesChange(event: any): void {
    this.datasAnaliseAcomph = event.value;
  }

  onAgrupamentosChange(event: any): void {
    const tipoSelecionado = event.value;
    this.selectedAgrupamento = tipoSelecionado;
    
    console.log('Tipo selecionado:', tipoSelecionado);
    console.log('Agrupamentos disponíveis:', this.agrupamentosData);
    
    this.agrupamentosDisponiveis = this.agrupamentosData
      .filter(ag => ag.tipo.toLowerCase() === tipoSelecionado.toLowerCase())
      .map(ag => ({
        value: ag.valorAgrupamento,
        viewValue: ag.valorAgrupamento
      }));
    
    console.log('Agrupamentos filtrados:', this.agrupamentosDisponiveis);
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

  private agruparDadosPorPeriodo(dados: any[], base: string): any[] {
    if (base === 'diario') {
      return dados.map(item => ({
        data: new Date(item.dataReferente).toISOString().substring(0, 10),
        valor: item.valor
      })).sort((a, b) => a.data.localeCompare(b.data));
    }

    const dadosAgrupados = new Map<string, DadoAgregado>();

    dados.forEach(item => {
      const data = new Date(item.dataReferente);
      let chave: string;

      if (base === 'mensal') {
        chave = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
      } else { // semanal
        const primeiroDiaSemana = new Date(data);
        primeiroDiaSemana.setDate(data.getDate() - data.getDay());
        chave = primeiroDiaSemana.toISOString().substring(0, 10);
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
        valor: valor / count
      }))
      .sort((a, b) => a.data.localeCompare(b.data));
  }

  private inicializarFiltros() {
    if (!this.selectedFonte && this.fontes.length > 0) {
      this.selectedFonte = this.fontes[0].value;
    }

    if (!this.selectedBase && this.bases.length > 0) {
      this.selectedBase = this.bases[0].value;
    }

    if (!this.selectedMedida && this.medidas.length > 0) {
      this.selectedMedida = this.medidas[0].value;
    }

    if (!this.selectedAgrupamento && this.agrupamentos.length > 0) {
      const primeiroAgrupamento = this.agrupamentos[0].value;
      
      const event = { value: primeiroAgrupamento };
      this.onAgrupamentosChange(event);
      
      setTimeout(() => {
        if (this.agrupamentosDisponiveis.length > 0 && !this.selectedAgrupamentoDisponivel) {
          this.selectedAgrupamentoDisponivel = this.agrupamentosDisponiveis[0].value;
        }
      }, 100);
    }
  }

  plotGraph() {
    if (!this.mapValues || this.mapValues.length === 0) {
      alert('Preencha os filtros e selecione os mapas');
      return;
    }

    this.inicializarFiltros();

    console.log('Agrupamento selecionado:', this.selectedAgrupamentoDisponivel);
    console.log('Base selecionada:', this.selectedBase);
    console.log('Fonte selecionada:', this.selectedFonte);
    console.log('Medida selecionada:', this.selectedMedida);
    
    const dadosProcessados = this.mapValues.map(mapa => {
      console.log('Processando mapa:', mapa.mapName);
      
      const dadosFiltrados = mapa.data.filter((item: any) => {
        const match = !this.selectedAgrupamentoDisponivel || 
                     item.agrupamento?.valorAgrupamento === this.selectedAgrupamentoDisponivel;
        console.log('Item agrupamento:', item.agrupamento, 'Match:', match);
        return match;
      });

      const dadosDiarios = dadosFiltrados[0]?.valoresMapa.map((item: any, index: number) => {
        const somaValores = dadosFiltrados.reduce((sum: number, dataItem: any) => {
          return sum + dataItem.valoresMapa[index].valor;
        }, 0);
        const mediaValor = somaValores / dadosFiltrados.length;

        return {
          dataReferente: item.dataReferente,
          valor: mediaValor
        };
      }) || [];

      const dadosAgrupados = this.agruparDadosPorPeriodo(dadosDiarios, this.selectedBase);

      return {
        nome: mapa.mapName,
        dados: dadosAgrupados
      };
    });

    console.log('Dados processados:', dadosProcessados);
    this.dadosGrafico.emit(dadosProcessados);
  }


}

