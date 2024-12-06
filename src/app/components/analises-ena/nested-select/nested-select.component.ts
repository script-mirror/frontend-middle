import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../../modules/material.module';


@Component({
  selector: 'app-nested-select',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    FormsModule
  ],
  templateUrl: './nested-select.component.html',
  styleUrl: './nested-select.component.css'
})
export class NestedSelectComponent {
    @Input() options: any[] = [];
}
