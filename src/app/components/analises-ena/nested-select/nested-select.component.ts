import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';


@Component({
  selector: 'app-nested-select',
  standalone: true,
  imports: [
    MatIconModule,
    MatFormFieldModule,
    CommonModule,
    FormsModule,
    MatInputModule,
    MatSelectModule,
    MatMenuModule,
    MatCheckboxModule
  ],
  templateUrl: './nested-select.component.html',
  styleUrl: './nested-select.component.css'
})
export class NestedSelectComponent {
    @Input() options: any[] = [];
}
