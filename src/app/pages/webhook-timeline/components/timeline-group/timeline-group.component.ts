import { Component, Input, OnInit } from '@angular/core';
import { TimelineGroup, TimelineEvent } from '../../webhook-timeline.types';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WebhookSintegreService } from '../../../../services/webhook-sintegre.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-timeline-group',
  templateUrl: './timeline-group.component.html',
  styleUrls: ['./timeline-group.component.css'],
})
export class TimelineGroupComponent implements OnInit {
  @Input() group!: TimelineGroup;
  hourMarkers: string[] = [];

  constructor(
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private webhookService: WebhookSintegreService
  ) {}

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

  onEventClick(event: TimelineEvent): void {
    if (event.downloadStatus === 'FAILED') {
      this.confirmAction(
        'Retry Download',
        'Are you sure you want to retry the download?',
        () => this.retryDownload(event)
      );
    } else if (
      event.downloadStatus === 'SUCCESS' ||
      event.downloadStatus === 'PROCESSED'
    ) {
      this.confirmAction(
        'Reprocess Webhook',
        'Are you sure you want to reprocess this webhook?',
        () => this.reprocessWebhook(event)
      );
    }
  }

  private confirmAction(
    title: string,
    message: string,
    action: () => void
  ): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '300px',
      data: {
        title,
        message,
        confirmButton: 'Yes',
        cancelButton: 'No',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        action();
      }
    });
  }

  private retryDownload(event: TimelineEvent): void {
    this.webhookService.retryDownload(event.id).subscribe({
      next: () => {
        this.snackBar.open(
          'Download retry request sent successfully!',
          'Close',
          {
            duration: 3000,
          }
        );
      },
      error: (error) => {
        console.error('Error retrying download:', error);
        this.snackBar.open(
          'Error retrying download. Please try again later.',
          'Close',
          { duration: 5000 }
        );
      },
    });
  }

  private reprocessWebhook(event: TimelineEvent): void {
    this.webhookService.reprocessWebhook(event.id).subscribe({
      next: () => {
        this.snackBar.open('Reprocess request sent successfully!', 'Close', {
          duration: 3000,
        });
      },
      error: (error) => {
        console.error('Error reprocessing webhook:', error);
        this.snackBar.open(
          'Error reprocessing webhook. Please try again later.',
          'Close',
          { duration: 5000 }
        );
      },
    });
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
      case 'PROCESSED':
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
      case 'PROCESSED':
        return 'check_circle';
      case 'FAILED':
        return 'error';
      default:
        return 'pending';
    }
  }
}
