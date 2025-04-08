import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupFilterMapasComponent } from './group-filter-mapas.component';

describe('FiltersGroupBComponent', () => {
  let component: GroupFilterMapasComponent;
  let fixture: ComponentFixture<GroupFilterMapasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupFilterMapasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroupFilterMapasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
