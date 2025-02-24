import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WebhookSintegreService } from '../../services/webhook-sintegre.service';
import { TimelineResponse, TimelineFilter } from './webhook-timeline.types';

@Component({
  selector: 'app-webhook-timeline',
  templateUrl: './webhook-timeline.component.html',
  styleUrls: ['./webhook-timeline.component.css'],
})
export class WebhookTimelineComponent implements OnInit {
  timelineData: TimelineResponse | null = null;
  filterForm: FormGroup;
  loading = false;
  error: string | null = null;
  hourMarkers: string[] = [];

  constructor(
    private webhookService: WebhookSintegreService,
    private formBuilder: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.filterForm = this.formBuilder.group({
      startDate: [''],
      endDate: [''],
      status: [''],
      nome: [''],
      processo: [''],
      macroProcesso: [''],
    });
  }

  ngOnInit(): void {
    this.generateHourMarkers();
    this.loadTimelineData();
    this.filterForm.valueChanges.subscribe(() => {
      this.loadTimelineData();
    });
  }

  private generateHourMarkers() {
    this.hourMarkers = Array.from(
      { length: 24 },
      (_, i) => `${i.toString().padStart(2, '0')}:00`
    );
  }

  loadTimelineData(): void {
    this.loading = true;
    this.error = null;

    const formValues = this.filterForm.value;
    const filters: TimelineFilter = {
      ...formValues,
      startDate: formValues.startDate
        ? new Date(formValues.startDate)
        : undefined,
      endDate: formValues.endDate ? new Date(formValues.endDate) : undefined,
    };

    this.webhookService.getTimeline(filters).subscribe({
      next: (data) => {
        this.timelineData = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load timeline data. Please try again.';
        this.loading = false;
        this.snackBar.open(this.error, 'Close', { duration: 5000 });
      },
    });
  }

  clearFilters(): void {
    this.filterForm.reset();
  }

  setToday(): void {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    this.filterForm.patchValue({
      startDate: todayStart,
      endDate: todayEnd,
    });
  }
}
