import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BackMiddleComponent } from './back-middle.component';

describe('BackMiddleComponent', () => {
  let component: BackMiddleComponent;
  let fixture: ComponentFixture<BackMiddleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackMiddleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BackMiddleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
