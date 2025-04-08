import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeographicMapsComponent } from './geographic-maps.component';

describe('GeographicMapsComponent', () => {
  let component: GeographicMapsComponent;
  let fixture: ComponentFixture<GeographicMapsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeographicMapsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GeographicMapsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
