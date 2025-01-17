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
    if (changes['dadosGrafico'] && this.dadosGrafico) {
      this.atualizarGrafico();
    }
  }

  private atualizarGrafico() {
    if (!this.dadosGrafico || this.dadosGrafico.length === 0) return;

    // Obtém todas as datas únicas de todos os mapas
    const todasDatas = new Set<string>();
    this.dadosGrafico.forEach(serie => {
      serie.dados.forEach((ponto: any) => {
        todasDatas.add(ponto.data);
      });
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

    this.chartOptions = {
      title: {
        text: 'Análise ENA',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: this.dadosGrafico.map(serie => serie.nome),
        top: '30px'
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
          rotate: 45
        }
      },
      yAxis: {
        type: 'value',
        name: 'MWmed',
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