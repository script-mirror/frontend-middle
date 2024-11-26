import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-filters-group-a',
  standalone: true,
  imports: [
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatNativeDateModule,
    CommonModule,
    MatButtonModule
  ],
  providers: [DatePipe],
  templateUrl: './filters-group-a.component.html',
  styleUrl: './filters-group-a.component.css'
})
export class FiltersGroupAComponent {
  selectedDates: Date[] = [];

  options1 = [
    { value: 'gpm', viewValue: 'GPM' },
    { value: 'pdb', viewValue: 'PDP' },
    { value: 'psat', viewValue: 'PSAT' },
  ];

  options2 = [
    { value: 'cfs', viewValue: 'CFS' },
    { value: 'gfs', viewValue: 'GFS' },
    { value: 'gefs', viewValue: 'GEFS' },
    { value: 'eta', viewValue: 'ETA' },
    { value: 'merge', viewValue: 'MERGE' },
  ];

  options3 = [
    { value: '00', viewValue: '00' },
    { value: '01', viewValue: '01' },
    { value: '02', viewValue: '02' },
    { value: '03', viewValue: '03' },
    { value: '04', viewValue: '04' },
    { value: '05', viewValue: '05' },
  ];

  addDate(event: any) {
    const date = event.value;
    const index = this.selectedDates.findIndex(d => d.getTime() === date.getTime());
    if (index >= 0) {
      this.selectedDates.splice(index, 1);
    } else {
      this.selectedDates.push(date);
    }
  }

  formatSelectedDates(): string {
    return this.selectedDates.map(date => date.toLocaleDateString()).join(', ');
  }
}
