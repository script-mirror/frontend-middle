import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalculadoraPldComponent } from './calculadora-pld.component';

describe('CalculadoraPldComponent', () => {
  let component: CalculadoraPldComponent;
  let fixture: ComponentFixture<CalculadoraPldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalculadoraPldComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CalculadoraPldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
