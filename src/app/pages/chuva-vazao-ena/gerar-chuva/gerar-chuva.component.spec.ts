import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GerarChuvaComponent } from './gerar-chuva.component';

describe('GerarChuvaComponent', () => {
  let component: GerarChuvaComponent;
  let fixture: ComponentFixture<GerarChuvaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GerarChuvaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GerarChuvaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
