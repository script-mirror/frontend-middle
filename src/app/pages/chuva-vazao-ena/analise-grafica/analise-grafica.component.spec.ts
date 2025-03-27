import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnalisesEnaComponent } from './analise-grafica.component';

describe('AnalisesEnaComponent', () => {
  let component: AnalisesEnaComponent;
  let fixture: ComponentFixture<AnalisesEnaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnalisesEnaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AnalisesEnaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
