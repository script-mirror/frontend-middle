// grafico-ena.component.ts
import { Component } from '@angular/core';
import { NgxEchartsDirective, provideEcharts, NgxEchartsModule } from 'ngx-echarts';
import { CommonModule } from '@angular/common';
import { EChartsOption } from 'echarts';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-grafico-ena',
  standalone: true,
  imports: [
    CommonModule, 
    NgxEchartsDirective,
    NgxEchartsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './grafico-ena.component.html',
  styleUrl: './grafico-ena.component.css',
  providers: [
    provideEcharts()
  ]
})
export class GraficoEnaComponent {
  chartOptions: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: [
        '2023-01-01', '2023-01-02', '2023-01-03', '2023-01-04', '2023-01-05', '2023-01-06',
        '2023-01-07', '2023-01-08', '2023-01-09', '2023-01-10', '2023-01-11', '2023-01-12',
        '2023-01-13', '2023-01-14', '2023-01-15', '2023-01-16', '2023-01-17', '2023-01-18',
        '2023-01-19', '2023-01-20', '2023-01-21', '2023-01-22', '2023-01-23', '2023-01-24',
        '2023-01-25', '2023-01-26', '2023-01-27', '2023-01-28', '2023-01-29', '2023-01-30',
        '2023-01-31'
      ]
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
    series: [{
      type: 'line',
      data: [
        5, 20, 36, 10, 10, 20, 15, 25, 30, 45, 50, 55, 60, 65, 70, 75, 10, 85, 40, 95, 100,
        105, 110, 115, 320, 125, 40, 35, 240, 115, 150
      ],
      smooth: true
    },
    {
      type: 'line',
      data: [
        10, 55, 11, 15, 15, 64, 20, 30, 33, 12, 233, 775, 65, 70, 75, 80, 15, 90, 65, 25, 100,
        105, 12, 115, 320, 23, 23, 45, 250, 125
      ],
      smooth: true
    }
  ]
  };
}