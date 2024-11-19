import {Component, EventEmitter, Input, Output, output} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatDatepickerInputEvent, MatDatepickerModule} from '@angular/material/datepicker';
import {MatInputModule} from '@angular/material/input';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatNativeDateModule} from '@angular/material/core';
import {CommonModule} from '@angular/common';
import {NgxMultipleDatesModule} from 'ngx-multiple-dates';
import {FormsModule} from '@angular/forms';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';

@Component({
  selector: 'app-filter-prevs',
  standalone: true,
  imports: [CommonModule,
    NgxMultipleDatesModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatNativeDateModule, FormsModule, MatCard, MatCardHeader, MatCardContent, MatCardTitle],
  templateUrl: './filter-prevs.component.html',
  styleUrl: './filter-prevs.component.css'
})
export class FilterPrevsComponent {
  selectedDates: Date[] = [];


  @Input() modelosSelecionados!: [];

  @Output() modelosSelecionadosChange = new EventEmitter<[]>();

  getModelsByDate(){
    console.log(this.selectedDates);
    return ['model1', 'model2', 'model3'];
  }

}
