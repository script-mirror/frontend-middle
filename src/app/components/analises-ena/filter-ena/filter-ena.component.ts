import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray } from '@angular/forms';

@Component({
  selector: 'app-filter-ena',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './filter-ena.component.html',
  styleUrls: ['./filter-ena.component.css']
})
export class FilterEnaComponent {
  @Input() enasSelecionadas: string[] = [];
  @Output() enasSelecionadasChange = new EventEmitter<string[]>();

  enaForm: FormGroup;
  acomphOptions: string[] = ['D-1', 'D-2', 'D-3']; // Exemplo de opções

  constructor(private fb: FormBuilder) {
    this.enaForm = this.fb.group({
      enaModels: this.fb.array([]),
    });
  }

  get enaModels() {
    return this.enaForm.get('enaModels') as FormArray;
  }

  adicionarEna() {
    const newEna = this.fb.group({
      referenceDay: ['']
    });
    this.enaModels.push(newEna);
  }

  emitirEnasSelecionadas() {
    const enas = this.enaModels.controls.map(control => control.value.referenceDay);
    this.enasSelecionadasChange.emit(enas);
  }
}
