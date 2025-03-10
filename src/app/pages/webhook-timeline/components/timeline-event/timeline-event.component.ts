import { Component, Input } from '@angular/core';
import { TimelineEvent } from '../../webhook-timeline.types';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WebhookSintegreService } from '../../../../services/webhook-sintegre.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-timeline-event',
  templateUrl: './timeline-event.component.html',
  styleUrls: ['./timeline-event.component.css'],
})
export class TimelineEventComponent {
  @Input() event!: TimelineEvent;

  constructor(
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private webhookService: WebhookSintegreService
  ) {}

  onEventClick(): void {
    if (this.event.downloadStatus === 'FAILED') {
      this.confirmAction(
        'Retry Download',
        'Are you sure you want to retry the download?',
        () => this.retryDownload()
      );
    } else if (
      this.event.downloadStatus === 'SUCCESS' ||
      this.event.downloadStatus === 'PROCESSED'
    ) {
      this.confirmAction(
        'Reprocess Webhook',
        'Are you sure you want to reprocess this webhook?',
        () => this.reprocessWebhook()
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

  private retryDownload(): void {
    this.webhookService.retryDownload(this.event.id).subscribe({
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

  private reprocessWebhook(): void {
    this.webhookService.reprocessWebhook(this.event.id).subscribe({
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
