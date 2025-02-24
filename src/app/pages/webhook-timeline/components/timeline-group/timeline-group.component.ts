import { Component, Input, OnInit } from '@angular/core';
import { TimelineGroup, TimelineEvent } from '../../webhook-timeline.types';

@Component({
  selector: 'app-timeline-group',
  templateUrl: './timeline-group.component.html',
  styleUrls: ['./timeline-group.component.css'],
})
export class TimelineGroupComponent implements OnInit {
  @Input() group!: TimelineGroup;
  hourMarkers: string[] = [];

  ngOnInit() {
    this.generateHourMarkers();
  }

  // Generate hour markers for the timeline (00:00 to 23:00)
  private generateHourMarkers() {
    this.hourMarkers = Array.from(
      { length: 24 },
      (_, i) => `${i.toString().padStart(2, '0')}:00`
    );
  }

  // Sort events by periodicidade
  get sortedEvents() {
    return [...this.group.events].sort((a, b) => {
      const dateA = new Date(a.periodicidade);
      const dateB = new Date(b.periodicidade);
      return dateA.getTime() - dateB.getTime();
    });
  }

  // Calculate event position on the timeline (0-100%)
  getEventPosition(event: TimelineEvent): number {
    const date = new Date(event.createdAt);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return ((hours * 60 + minutes) / (24 * 60)) * 100;
  }

  // Get tooltip text for event
  getEventTooltip(event: TimelineEvent): string {
    const date = new Date(event.createdAt);
    return `${event.nome}
Data Produto: ${event.dataProduto}
Status: ${event.downloadStatus}
${event.errorMessage ? `Error: ${event.errorMessage}` : ''}
Created: ${date.toLocaleString()}`;
  }

  // Get status color for event
  getStatusColor(status: string): string {
    switch (status) {
      case 'SUCCESS':
        return '#4caf50';
      case 'FAILED':
        return '#f44336';
      default:
        return '#ff9800';
    }
  }

  // Get status icon for event
  getStatusIcon(status: string): string {
    switch (status) {
      case 'SUCCESS':
        return 'check_circle';
      case 'FAILED':
        return 'error';
      default:
        return 'pending';
    }
  }
}
