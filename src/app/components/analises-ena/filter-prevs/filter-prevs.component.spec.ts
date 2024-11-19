import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterPrevsComponent } from './filter-prevs.component';

describe('FilterPrevsComponent', () => {
  let component: FilterPrevsComponent;
  let fixture: ComponentFixture<FilterPrevsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterPrevsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilterPrevsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
