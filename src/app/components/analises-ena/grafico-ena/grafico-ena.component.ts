// grafico-ena.component.ts
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NgxEchartsDirective, provideEcharts, NgxEchartsModule } from 'ngx-echarts';
import { CommonModule } from '@angular/common';
import { EChartsOption, LineSeriesOption } from 'echarts';
import { MaterialModule } from '../../../modules/material.module';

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
  @Input() dadosGrafico: any[] = [];
  
  chartOptions: EChartsOption = {};

  ngOnChanges(changes: SimpleChanges) {
    if (changes['dadosGrafico']) {
      this.atualizarGrafico();
    }
  }

  private atualizarGrafico() {
    if (!this.dadosGrafico || this.dadosGrafico.length === 0) {
        this.chartOptions = {}; // Limpa as opções do gráfico
        return;
    }

    // Obtém todas as datas únicas de todos os mapas
    const todasDatas = new Set<string>();
    this.dadosGrafico.forEach(serie => {
        if (serie.dados) {
            serie.dados.forEach((ponto: any) => {
                todasDatas.add(ponto.data);
            });
        }
    });

    // Converte para array e ordena as datas
    const datas = Array.from(todasDatas).sort();

    // Cria as séries de dados
    const series: LineSeriesOption[] = this.dadosGrafico.map(serie => ({
        name: serie.nome,
        type: 'line',
        data: datas.map(data => {
            const ponto = serie.dados.find((p: any) => p.data === data);
            return ponto ? ponto.valor : null;
        }),
        smooth: true
    }));

    // Atualiza as opções do gráfico
    this.chartOptions = {
      title: {
        text: 'ABA1',
        left: 'center',
        textStyle: {
          color: '#FFFFFF'
        }
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: this.dadosGrafico.map(serie => serie.nome),
        top: '30px',
        textStyle: {
          color: '#FFFFFF'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '10%',
        containLabel: true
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
        }
      },
      yAxis: {
        type: 'value',
        name: 'MWmed',
        nameTextStyle: {
          color: '#FFFFFF'
        },
        axisLabel: {
          color: '#FFFFFF'
        },
        axisLine: {
          lineStyle: {
            color: '#FFFFFF'
          }
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        }
      },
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