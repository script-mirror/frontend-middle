import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstudosMiddleComponent } from './estudos-middle.component';

describe('EstudosMiddleComponent', () => {
  let component: EstudosMiddleComponent;
  let fixture: ComponentFixture<EstudosMiddleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstudosMiddleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EstudosMiddleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
