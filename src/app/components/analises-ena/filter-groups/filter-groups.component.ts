import { Component } from '@angular/core';
import { CommonModule } from '@angular/common'; // Importe o CommonModule
import { MatSelectModule, MatSelectChange } from '@angular/material/select';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';

@Component({
  selector: 'app-filter-groups',
  standalone: true,
  imports: [
    CommonModule,
    MatSelectModule,
    MatCard, 
    MatCardHeader, 
    MatCardContent, 
    MatCardTitle
  ],
  templateUrl: './filter-groups.component.html',
  styleUrl: './filter-groups.component.css'
})
export class FilterGroupsComponent {
  selectedFilter: string = '';

  onFilterChange(event: MatSelectChange): void { // Altere o tipo do parâmetro para MatSelectChange
    this.selectedFilter = event.value;
  }
}
