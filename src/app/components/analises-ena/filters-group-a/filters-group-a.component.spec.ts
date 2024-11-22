import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FiltersGroupAComponent } from './filters-group-a.component';

describe('FiltersGroupAComponent', () => {
  let component: FiltersGroupAComponent;
  let fixture: ComponentFixture<FiltersGroupAComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FiltersGroupAComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FiltersGroupAComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
