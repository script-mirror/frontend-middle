import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApiMiddleComponent } from './api-middle.component';

describe('ApiMiddleComponent', () => {
  let component: ApiMiddleComponent;
  let fixture: ComponentFixture<ApiMiddleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApiMiddleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ApiMiddleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
