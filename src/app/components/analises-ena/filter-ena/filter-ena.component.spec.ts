import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterEnaComponent } from './filter-ena.component';

describe('FilterEnaComponent', () => {
  let component: FilterEnaComponent;
  let fixture: ComponentFixture<FilterEnaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterEnaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilterEnaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
