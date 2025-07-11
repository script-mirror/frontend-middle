import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  NgxEchartsDirective,
  provideEcharts,
  NgxEchartsModule,
} from 'ngx-echarts';
import { CommonModule } from '@angular/common';
import { EChartsOption, LineSeriesOption } from 'echarts';
import { MaterialModule } from '../../../../modules/material.module';
import type {
  Map,
  ValorMapa,
  MapaContent,
} from '../../../../services/ENA/mapas.service';

@Component({
  selector: 'app-grafico-box',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    NgxEchartsDirective,
    NgxEchartsModule,
    MaterialModule,
  ],
  templateUrl: './grafico-box.component.html',
  styleUrl: './grafico-box.component.css',
  providers: [provideEcharts()],
})
export class GraficoBoxComponent
  implements OnInit, OnChanges, AfterViewInit, OnDestroy
{
  @Input() dadosGrafico: Map[] = [];
  @ViewChild('chartContainer') chartContainer?: ElementRef;

  chartOptions: EChartsOption = {};
  initOpts: object = {
    renderer: 'canvas',
    width: '100%', // Set to 100% to match container
    height: '100%', // Set to 100% to match container
  };

  isUpdating: boolean = false; // Track when chart is updating
  private previousData: Map[] = []; // Store previous data for comparison
  private updateTimeout: any = null; // Timeout for update delay
  private resizeObserver?: ResizeObserver;
  private chartInstance: any = null;
  private chartInitialized: boolean = false;
  private resizeTimeout: any = null;

  private readonly defaultColors = [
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

  ngOnInit() {
    this.setupResizeHandling();
  }

  ngAfterViewInit() {
    // Force chart to initialize with proper dimensions
    setTimeout(() => {
      this.updateChartSize();
    }, 200);
  }

  ngOnDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }

    window.removeEventListener('resize', this.onWindowResize);

    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['dadosGrafico']) {
      // Check if data has actually changed
      if (this.hasDataChanged(this.previousData, this.dadosGrafico)) {
        // Trigger the update animation
        this.isUpdating = true;

        // Store a copy of the current data
        this.previousData = [...this.dadosGrafico];

        // Use timeout to create a visual transition
        if (this.updateTimeout) {
          clearTimeout(this.updateTimeout);
        }

        this.updateTimeout = setTimeout(() => {
          this.atualizarGrafico();

          // End the updating state after the chart has been updated
          setTimeout(() => {
            this.isUpdating = false;
          }, 300);
        }, 200); // Short delay before updating
      } else {
        // Data hasn't changed meaningfully, just update without animation
        this.atualizarGrafico();
      }

      setTimeout(() => {
        this.updateChartSize();
      }, 300);
    }
  }

  onChartInit(event: any) {
    this.chartInstance = event;
    this.chartInitialized = true;

    // Enable transition animation in the chart
    this.chartInstance.setOption({
      transition: ['all'],
      animationDuration: 500,
      animationEasing: 'cubicOut',
      animationThreshold: 2000,
    });

    // Ensure loading state is cleared
    this.isUpdating = false;

    // After chart initialization, update its size
    setTimeout(() => {
      this.updateChartSize();
    }, 300);
  }
  trackByGraficoId(index: number, grafico: any): string {
    return grafico.id;
  }
  private setupResizeHandling() {
    // Setup window resize listener
    this.onWindowResize = this.onWindowResize.bind(this);
    window.addEventListener('resize', this.onWindowResize);

    // Use ResizeObserver if available
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        this.debounceResize();
      });

      // Wait for view to be initialized
      setTimeout(() => {
        if (this.chartContainer?.nativeElement) {
          this.resizeObserver?.observe(this.chartContainer.nativeElement);
        }

        // Also observe the parent container
        const parentElement = document.querySelector('.boxGraphicContent');
        if (parentElement) {
          this.resizeObserver?.observe(parentElement);
        }
      }, 100);
    }
  }

  private onWindowResize() {
    this.debounceResize();
  }

  private debounceResize() {
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }

    this.resizeTimeout = setTimeout(() => {
      this.updateChartSize();
    }, 100);
  }

  private updateChartSize() {
    if (!this.chartInstance || !this.chartInitialized) {
      return;
    }

    try {
      const container = this.chartContainer?.nativeElement;
      if (container) {
        // Get the actual container dimensions
        const containerRect = container.getBoundingClientRect();
        const parentElement =
          container.closest('.chart-container') ||
          container.closest('.boxGraphicContent') ||
          container.parentElement;

        if (parentElement) {
          const parentRect = parentElement.getBoundingClientRect();
          const width = Math.max(parentRect.width - 32, 400); // Account for padding
          const height = Math.max(parentRect.height - 32, 450); // Account for padding

          this.chartInstance.resize({
            width: width,
            height: height,
          });

          // Apply CSS classes for better styling
          container.classList.add('echarts-container');
          if (this.isUpdating) {
            container.classList.add('chart-updating');
            container.classList.remove('chart-ready');
          } else {
            container.classList.add('chart-ready');
            container.classList.remove('chart-updating');
          }
        }
      }
    } catch (error) {
      console.error('Error resizing chart:', error);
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

    // Get unique dates - improved data extraction
    const todasDatas = new Set<string>();
    this.dadosGrafico.forEach((serie) => {
      if (serie.data && Array.isArray(serie.data)) {
        serie.data.forEach((item) => {
          if (item.valoresMapa && Array.isArray(item.valoresMapa)) {
            item.valoresMapa.forEach((ponto: ValorMapa) => {
              if (ponto.dataReferente) {
                const dateStr = ponto.dataReferente.toString().split('T')[0];
                todasDatas.add(dateStr);
              }
            });
          }
        });
      }
    });

    if (todasDatas.size === 0) {
      console.warn('⚠️ No valid dates found in data');
      this.chartOptions = {};
      return;
    }

    const datas = Array.from(todasDatas).sort();

    const unidadesUnicas = new Set(
      this.dadosGrafico.map((serie) => serie.measuringUnit)
    );
    const yAxes: any[] = [];
    const unidadeToIndex = new Map<string, number>();

    // Extract colors from dadosGrafico or use default colors as fallback
    const seriesColors = this.dadosGrafico.map(
      (serie, index) =>
        serie.color || this.defaultColors[index % this.defaultColors.length]
    );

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
            color: seriesColors[index % seriesColors.length],
            type:
              this.dadosGrafico[index]?.graphType === 'dashed'
                ? 'dashed'
                : 'solid',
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

    // Create series with improved data extraction
    const series = this.dadosGrafico.map((serie, index) => {
      const serieData = datas.map((data) => {
        let value = null;

        // Search through all data items for this serie
        if (serie.data && Array.isArray(serie.data)) {
          for (const item of serie.data) {
            if (item.valoresMapa && Array.isArray(item.valoresMapa)) {
              const valorMapa = item.valoresMapa.find(
                (v: ValorMapa) =>
                  v.dataReferente &&
                  v.dataReferente.toString().split('T')[0] === data
              );
              if (
                valorMapa &&
                valorMapa.valor !== undefined &&
                valorMapa.valor !== null
              ) {
                value = Number(valorMapa.valor);
                break;
              }
            }
          }
        }

        return value;
      });

      return {
        name: serie.mapName,
        type:
          this.defaultTypeByMapType.get(serie.mapType?.toLowerCase() || '') ||
          'line',
        yAxisIndex: unidadeToIndex.get(serie.measuringUnit),
        color:
          serie.color || this.defaultColors[index % this.defaultColors.length],
        graphType: serie.graphType,
        data: serieData,
      };
    });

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

    // Define preferred map types order for tooltip
    const mapTypeOrder = ['chuva', 'vazao', 'ena'];

    this.chartOptions = {
      color: seriesColors,
      transition: ['all'], // Enable smooth transitions for all properties
      animationDuration: 500, // Duration of animation in milliseconds
      animationEasing: 'cubicOut', // Animation easing function
      animationThreshold: 2000, // Increase threshold to ensure animation runs
      animationDurationUpdate: 500, // Duration for updates
      animationEasingUpdate: 'cubicOut', // Easing function for updates
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
        },
        backgroundColor: 'rgba(50, 50, 50, 0.9)',
        borderColor: '#666',
        borderWidth: 1,
        textStyle: {
          color: '#fff',
        },
        formatter: (params: any) => {
          const paramsList = Array.isArray(params) ? params : [params];
          if (paramsList.length === 0) return '';

          // Get date from first series
          const date = paramsList[0].axisValue;

          // Group series by mapType
          const seriesByMapType = new Map<string, any[]>();

          // First, collect all params
          paramsList.forEach((param) => {
            const serie = this.dadosGrafico[param.seriesIndex];
            const mapType = serie.mapType?.toLowerCase() || 'outros';

            if (!seriesByMapType.has(mapType)) {
              seriesByMapType.set(mapType, []);
            }
            seriesByMapType.get(mapType)?.push(param);
          });

          // Start building tooltip HTML
          let tooltipContent = `<div style="margin: 0px 0 0; font-weight: bold;">${date}</div><table style="width: 100%; margin-top: 8px;">`;

          // Add rows ordered by mapType
          mapTypeOrder.forEach((mapType) => {
            const mapTypeParams = seriesByMapType.get(mapType) || [];

            // Skip if no series of this mapType
            if (mapTypeParams.length === 0) return;

            // Add a divider and mapType title if we have data for this type
            tooltipContent += `<tr><td colspan="3" style="border-top: 1px solid #aaa; padding-top: 5px; font-weight: bold; color: #ddd;">${this.getMapTypeTitle(
              mapType
            )}</td></tr>`;

            // Add each series in this mapType
            mapTypeParams.forEach((param) => {
              // Only show parameters with valid values
              if (param.value === null || param.value === undefined) return;

              // Determine if this is the currently hovered point
              const isHovered =
                param.componentSubType === 'line'
                  ? param.dataIndex === param.encode.x &&
                    param.encode.x === param.encode.x
                  : param.componentSubType === 'bar' &&
                    param.componentIndex === param.seriesIndex;

              // Style for the hovered series
              const highlightStyle = isHovered
                ? 'background-color: rgba(255, 255, 255, 0.15); font-weight: bold;'
                : '';

              const marker =
                param.marker ||
                `<span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:${param.color};"></span>`;

              // Display the value with appropriate precision
              const displayValue =
                typeof param.value === 'number'
                  ? param.value.toFixed(2)
                  : param.value;

              const unit = this.dadosGrafico[param.seriesIndex].measuringUnit;

              tooltipContent += `
                <tr style="${highlightStyle}">
                  <td style="padding: 3px 5px;">${marker} ${param.seriesName}</td>
                  <td style="padding: 3px 5px; text-align: right;">${displayValue}</td>
                  <td style="padding: 3px 5px; text-align: left;">${unit}</td>
                </tr>`;
            });
          });

          // Handle any other series not in predefined categories
          const otherParams = paramsList.filter((param) => {
            const serie = this.dadosGrafico[param.seriesIndex];
            const mapType = serie.mapType?.toLowerCase() || '';
            return !mapTypeOrder.includes(mapType);
          });

          if (otherParams.length > 0) {
            tooltipContent += `<tr><td colspan="3" style="border-top: 1px solid #aaa; padding-top: 5px; font-weight: bold; color: #ddd;">Outros</td></tr>`;

            otherParams.forEach((param) => {
              if (param.value === null || param.value === undefined) return;

              const marker =
                param.marker ||
                `<span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:${param.color};"></span>`;

              const displayValue =
                typeof param.value === 'number'
                  ? param.value.toFixed(2)
                  : param.value;

              const unit = this.dadosGrafico[param.seriesIndex].measuringUnit;

              tooltipContent += `
                <tr>
                  <td style="padding: 3px 5px;">${marker} ${param.seriesName}</td>
                  <td style="padding: 3px 5px; text-align: right;">${displayValue}</td>
                  <td style="padding: 3px 5px; text-align: left;">${unit}</td>
                </tr>`;
            });
          }

          tooltipContent += '</table>';
          return tooltipContent;
        },
      },
      grid: {
        left: '10%',
        right: '10%',
        top: '120px',
        bottom: '120px',
        containLabel: true,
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
        top: '10px',
        right: '20px',
      },
      legend: {
        type: 'scroll',
        data: this.dadosGrafico.map((serie) => serie.mapName),
        top: '60px',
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
        padding: [10, 20, 10, 20],
      },
      xAxis: {
        type: 'category',
        data: datas,
        axisLabel: {
          rotate: 45,
          color: '#FFFFFF',
          margin: 15,
        },
        axisLine: {
          lineStyle: {
            color: '#FFFFFF',
          },
        },
        axisTick: {
          alignWithLabel: true,
          length: 8,
        },
      },
      yAxis: yAxes.map((axis, index) => ({
        ...axis,
        nameGap: 50,
        axisLabel: {
          ...axis.axisLabel,
          margin: 15,
        },
      })),
      dataZoom: [
        {
          type: 'slider',
          start: 0,
          end: 100,
          xAxisIndex: 0,
          height: 30,
          bottom: '60px',
        },
        {
          type: 'inside',
          start: 0,
          end: 100,
          xAxisIndex: 0,
        },
        // Y-axis dataZoom components - one for each y-axis
        ...Array.from(unidadesUnicas).map((_, index) => ({
          type: 'slider',
          yAxisIndex: index,
          start: 0,
          end: 100,
          orient: 'vertical' as const,
          right: index % 2 === 0 ? 5 : undefined,
          left: index % 2 === 1 ? 5 : undefined,
          filterMode: 'empty' as const,
        })),
        ...Array.from(unidadesUnicas).map((_, index) => ({
          type: 'inside',
          yAxisIndex: index,
          start: 0,
          end: 100,
          orient: 'vertical' as const,
          filterMode: 'empty' as const,
        })),
      ],
      series: series,
      animation: true, // Enable animation for better visual feedback
    };

    // Force chart update if already initialized
    if (this.chartInitialized && this.chartInstance) {
      setTimeout(() => {
        try {
          this.chartInstance.setOption(this.chartOptions, true);
          this.chartInstance.resize();

          // Ensure loading overlay is hidden after chart update
          this.isUpdating = false;
        } catch (error) {
          console.error('❌ Error updating chart:', error);
          this.isUpdating = false;
        }
      }, 50);
    } else {
      // If chart is not initialized yet, ensure loading state is cleared
      setTimeout(() => {
        this.isUpdating = false;
      }, 1000);
    }
  }

  // Improved resize chart method
  private resizeChart() {
    // Find all echarts instances in the component
    const chartInstances = document.querySelectorAll('.echarts-for-angular');

    if (chartInstances.length > 0) {
      // Dispatch resize event to window
      window.dispatchEvent(new Event('resize'));

      // Also try to explicitly resize any echarts instances
      // This uses the echarts API if available
      if ((window as any).echarts) {
        const echartsAPI = (window as any).echarts;
        echartsAPI.getInstanceByDom(chartInstances[0])?.resize();
      }
    }
  }

  /**
   * Get display title for a map type
   * @param mapType The map type identifier
   * @returns A user-friendly title for the map type
   */
  private getMapTypeTitle(mapType: string): string {
    const titles: Record<string, string> = {
      chuva: 'Precipitação',
      vazao: 'Vazão',
      ena: 'ENA',
    };

    return (
      titles[mapType] || mapType.charAt(0).toUpperCase() + mapType.slice(1)
    );
  }

  // Helper method to determine if data has meaningfully changed
  private hasDataChanged(oldData: Map[], newData: Map[]): boolean {
    // If lengths differ, data has obviously changed
    if (oldData.length !== newData.length) {
      return true;
    }

    // Compare IDs of maps to quickly check if collection has changed
    const oldIds = new Set(oldData.map((map) => map._id));
    const newIds = new Set(newData.map((map) => map._id));

    if (oldIds.size !== newIds.size) {
      return true;
    }

    // Check if all IDs in new data exist in old data
    for (const id of newIds) {
      if (!oldIds.has(id)) {
        return true;
      }
    }

    return false;
  }
}
