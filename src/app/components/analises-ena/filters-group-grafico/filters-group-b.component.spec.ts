import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FiltersGroupBComponent } from './filters-group-b.component';

describe('FiltersGroupBComponent', () => {
  let component: FiltersGroupBComponent;
  let fixture: ComponentFixture<FiltersGroupBComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FiltersGroupBComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FiltersGroupBComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
