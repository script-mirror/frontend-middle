import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupSelecaoRainMapasComponent } from './group-selecao-rain-mapas.component';

describe('GroupSelecaoRainMapasComponent', () => {
  let component: GroupSelecaoRainMapasComponent;
  let fixture: ComponentFixture<GroupSelecaoRainMapasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupSelecaoRainMapasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroupSelecaoRainMapasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
