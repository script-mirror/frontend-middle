// grafico-ena.component.ts
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NgxEchartsDirective, provideEcharts, NgxEchartsModule } from 'ngx-echarts';
import { CommonModule } from '@angular/common';
import { EChartsOption, LineSeriesOption } from 'echarts';
import { MaterialModule } from '../../../modules/material.module';
import { SerieProcessada } from '../group-filter-mapas/group-filter-mapas.component';

@Component({
  selector: 'app-grafico-ena',
  standalone: true,
  imports: [
    CommonModule, 
    NgxEchartsDirective,
    NgxEchartsModule,
    MaterialModule
  ],
  templateUrl: './grafico-ena.component.html',
  styleUrl: './grafico-ena.component.css',
  providers: [
    provideEcharts()
  ]
})
export class GraficoEnaComponent implements OnChanges {
  @Input() dadosGrafico: SerieProcessada[] = [];
  chartOptions: EChartsOption = {};
  private readonly colors = ['#5470C6', '#91CC75', '#EE6666', '#73C0DE', '#3BA272', '#FC8452', '#9A60B4', '#EA7CCC'];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['dadosGrafico']) {
      this.atualizarGrafico();
    }
  }

  private atualizarGrafico() {
    if (!this.dadosGrafico || this.dadosGrafico.length === 0) {
      this.chartOptions = {};
      return;
    }

    // Get unique dates
    const todasDatas = new Set<string>();
    this.dadosGrafico.forEach(serie => {
      serie.dados.forEach((ponto: any) => {
        todasDatas.add(ponto.data);
      });
    });
    const datas = Array.from(todasDatas).sort();

    // Get unique measuring units and create Y axes configuration
    const unidadesUnicas = new Set(this.dadosGrafico.map(serie => serie.measuringUnit));
    const yAxes: any[] = [];
    const unidadeToIndex = new Map<string, number>();

    Array.from(unidadesUnicas).forEach((unidade, index) => {
      unidadeToIndex.set(unidade, index);
      
      const position = index % 2 === 0 ? 'right' : 'left';
      const offset = position === 'right' ? index * 40 : 0;

      yAxes.push({
        type: 'value',
        name: unidade,
        position: position,
        offset: offset,
        alignTicks: true,
        axisLine: {
          show: true,
          lineStyle: {
            color: this.colors[index % this.colors.length]
          }
        },
        axisLabel: {
          formatter: `{value} ${unidade}`,
          color: '#FFFFFF'
        },
        nameTextStyle: {
          color: '#FFFFFF'
        }
      });
    });

    // Create series with corresponding yAxisIndex
    const series = this.dadosGrafico.map((serie, index) => ({
      name: serie.nome,
      type: 'line' as const,
      yAxisIndex: unidadeToIndex.get(serie.measuringUnit),
      data: datas.map(data => {
        const ponto = serie.dados.find((p: any) => p.data === data);
        return ponto ? Number(ponto.valor) : null;
      }),
      smooth: true
    }));

    this.chartOptions = {
      color: this.colors,
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross'
        }
      },
      grid: {
        right: '20%',
        left: '10%'
      },
      toolbox: {
        feature: {
          dataView: { show: true, readOnly: false },
          restore: { show: true },
          saveAsImage: { show: true }
        },
        iconStyle: {
          borderColor: '#FFFFFF'
        }
      },
      legend: {
        data: this.dadosGrafico.map(serie => serie.nome),
        top: '30px',
        textStyle: {
          color: '#FFFFFF'
        }
      },
      xAxis: {
        type: 'category',
        data: datas,
        axisLabel: {
          rotate: 45,
          color: '#FFFFFF'
        },
        axisLine: {
          lineStyle: {
            color: '#FFFFFF'
          }
        },
        axisTick: {
          alignWithLabel: true
        }
      },
      yAxis: yAxes,
      dataZoom: [
        {
          type: 'slider',
          start: 0,
          end: 100
        },
        {
          type: 'inside',
          start: 0,
          end: 100
        }
      ],
      series: series
    };
  }
}