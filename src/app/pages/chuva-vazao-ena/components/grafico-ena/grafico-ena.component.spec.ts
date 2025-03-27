import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GraficoEnaComponent } from './grafico-ena.component';

describe('GraficoEnaComponent', () => {
  let component: GraficoEnaComponent;
  let fixture: ComponentFixture<GraficoEnaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GraficoEnaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GraficoEnaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
