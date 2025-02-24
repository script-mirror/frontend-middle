import { Component, Input } from '@angular/core';
import { TimelineEvent } from '../../webhook-timeline.types';

@Component({
  selector: 'app-timeline-event',
  templateUrl: './timeline-event.component.html',
  styleUrls: ['./timeline-event.component.css'],
})
export class TimelineEventComponent {
  @Input() event!: TimelineEvent;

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

  formatDate(date: string): string {
    return new Date(date).toLocaleString();
  }
}
