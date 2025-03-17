import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupSelecaoMapasComponent } from './group-selecao-mapas.component';

describe('GroupSelecaoMapasComponent', () => {
  let component: GroupSelecaoMapasComponent;
  let fixture: ComponentFixture<GroupSelecaoMapasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupSelecaoMapasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroupSelecaoMapasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
