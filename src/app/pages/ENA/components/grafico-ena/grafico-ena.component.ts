import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import {
  NgxEchartsDirective,
  provideEcharts,
  NgxEchartsModule,
} from 'ngx-echarts';
import { CommonModule } from '@angular/common';
import { EChartsOption, LineSeriesOption } from 'echarts';
import { MaterialModule } from '../../../../modules/material.module';
import { SerieProcessada } from '../group-filter-mapas/group-filter-mapas.component';

@Component({
  selector: 'app-grafico-ena',
  standalone: true,
  imports: [
    CommonModule,
    NgxEchartsDirective,
    NgxEchartsModule,
    MaterialModule,
  ],
  templateUrl: './grafico-ena.component.html',
  styleUrl: './grafico-ena.component.css',
  providers: [provideEcharts()],
})
export class GraficoEnaComponent implements OnChanges {
  @Input() dadosGrafico: SerieProcessada[] = [];
  chartOptions: EChartsOption = {};
  private readonly colors = [
    '#5470C6',
    '#91CC75',
    '#EE6666',
    '#73C0DE',
    '#3BA272',
    '#FC8452',
    '#9A60B4',
    '#EA7CCC',
  ];

  private readonly defaultTypeByMapType = new Map<string, 'line' | 'bar'>([
    ['chuva', 'bar'],
    ['vazao', 'line'],
    ['ena', 'line'],
  ]);

  ngOnChanges(changes: SimpleChanges) {
    if (changes['dadosGrafico']) {
      this.atualizarGrafico();
    }
  }

  private downloadCSV(csv: string, filename: string) {
    const blob = new Blob(['\ufeff' + csv], {
      type: 'text/csv;charset=utf-8;',
    });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  private atualizarGrafico() {
    if (!this.dadosGrafico || this.dadosGrafico.length === 0) {
      this.chartOptions = {};
      return;
    }

    // Get unique dates
    const todasDatas = new Set<string>();
    this.dadosGrafico.forEach((serie) => {
      serie.dados.forEach((ponto: any) => {
        todasDatas.add(ponto.data);
      });
    });
    const datas = Array.from(todasDatas).sort();

    const unidadesUnicas = new Set(
      this.dadosGrafico.map((serie) => serie.measuringUnit)
    );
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
        scale: true,
        axisLine: {
          show: true,
          lineStyle: {
            color: this.colors[index % this.colors.length],
          },
        },
        axisLabel: {
          formatter: `{value} ${unidade}`,
          color: '#FFFFFF',
        },
        nameTextStyle: {
          color: '#FFFFFF',
        },
      });
    });

    // Get indices of 'chuva' type series
    const seriesIndicesChuva = this.dadosGrafico
      .map((serie, index) =>
        serie.mapType?.toLowerCase() === 'chuva' ? index : -1
      )
      .filter((index) => index !== -1);

    // Create series with corresponding yAxisIndex and type based on mapType
    const series = this.dadosGrafico.map((serie, index) => ({
      name: serie.nome,
      type:
        this.defaultTypeByMapType.get(serie.mapType?.toLowerCase() || '') ||
        'line',
      yAxisIndex: unidadeToIndex.get(serie.measuringUnit),
      data: datas.map((data) => {
        const ponto = serie.dados.find((p: any) => p.data === data);
        return ponto ? Number(ponto.valor) : null;
      }),
    }));

    const magicTypeConfig = {
      show: seriesIndicesChuva.length > 0,
      type: ['line', 'bar'] as const,
      seriesIndex: {
        line: seriesIndicesChuva,
        bar: seriesIndicesChuva,
      },
      title: {
        line: 'Precipitação em linhas',
        bar: 'Precipitação em barras',
      },
    };

    this.chartOptions = {
      color: this.colors,
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
        },
      },
      grid: {
        right: '5%',
        left: '5%',
        top: '80px',
        bottom: '100px',
      },
      toolbox: {
        feature: {
          myTool: {
            show: true,
            title: 'Exportar CSV',
            icon: 'path://M4.7,22.9L29.3,45.5L54.7,23.4M4.6,43.6L4.6,58L53.8,58L53.8,43.6M29.2,45.1L29.2,0', // Ícone de download
            onclick: (e: any, chart: any) => {
              const axisData = (this.chartOptions?.xAxis as any)
                ?.data as string[];
              const series = this.chartOptions?.series as any[];

              // Criar cabeçalho do CSV
              let csv = 'Data,' + series.map((s) => s.name).join(',') + '\n';

              // Adicionar dados
              axisData.forEach((data, idx) => {
                let row = [data];
                series.forEach((s) => {
                  const value =
                    s.data[idx] !== null ? s.data[idx].toFixed(2) : '';
                  row.push(value);
                });
                csv += row.join(',') + '\n';
              });

              // Download do arquivo
              this.downloadCSV(csv, 'dados_grafico.csv');
            },
          },
          dataView: {
            show: true,
            readOnly: false,
            title: 'Dados do Gráfico',
            lang: ['Dados do Gráfico', 'Fechar', 'Atualizar'],
            backgroundColor: '#1f1f1f',
            textareaColor: '#2f2f2f',
            textareaBorderColor: '#333',
            textColor: '#fff',
            buttonColor: '#1890ff',
            buttonTextColor: '#fff',
            optionToContent: (opt: any) => {
              const axisData = opt.xAxis[0].data;
              const series = opt.series;

              let table =
                '<table style="width:100%;border-collapse:collapse;text-align:center;background-color:#1f1f1f;color:#fff">';

              // Header
              table +=
                '<thead><tr><th style="padding:8px;border:1px solid #333">Data</th>';
              series.forEach((s: any) => {
                table += `<th style="padding:8px;border:1px solid #333">${s.name}</th>`;
              });
              table += '</tr></thead>';

              // Body
              table += '<tbody>';
              axisData.forEach((data: any, idx: number) => {
                table += `<tr><td style="padding:8px;border:1px solid #333">${data}</td>`;
                series.forEach((s: any) => {
                  const value =
                    s.data[idx] !== null ? s.data[idx].toFixed(2) : '-';
                  table += `<td style="padding:8px;border:1px solid #333">${value}</td>`;
                });
                table += '</tr>';
              });
              table += '</tbody></table>';

              return table;
            },
          },
          saveAsImage: { show: true },
          magicType: magicTypeConfig as any,
        },
        iconStyle: {
          borderColor: '#FFFFFF',
        },
      },
      legend: {
        type: 'scroll',
        data: this.dadosGrafico.map((serie) => serie.nome),
        top: '30px',
        textStyle: {
          color: '#FFFFFF',
        },
        pageButtonItemGap: 5,
        pageButtonGap: 5,
        pageButtonPosition: 'end',
        pageFormatter: '{current}/{total}',
        pageIconColor: '#fff',
        pageIconInactiveColor: '#aaa',
        pageIconSize: 15,
        pageTextStyle: {
          color: '#fff',
        },
        orient: 'horizontal',
        width: '80%',
        left: 'center',
        backgroundColor: 'transparent',
      },
      xAxis: {
        type: 'category',
        data: datas,
        axisLabel: {
          rotate: 45,
          color: '#FFFFFF',
        },
        axisLine: {
          lineStyle: {
            color: '#FFFFFF',
          },
        },
        axisTick: {
          alignWithLabel: true,
        },
      },
      yAxis: yAxes,
      dataZoom: [
        {
          type: 'slider',
          start: 0,
          end: 100,
        },
        {
          type: 'inside',
          start: 0,
          end: 100,
        },
      ],
      series: series,
    };
  }
}
