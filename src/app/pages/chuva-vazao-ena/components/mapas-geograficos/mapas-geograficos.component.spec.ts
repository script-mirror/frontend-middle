import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapasGeograficosComponent } from './mapas-geograficos.component';

describe('MapasGeograficosComponent', () => {
  let component: MapasGeograficosComponent;
  let fixture: ComponentFixture<MapasGeograficosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapasGeograficosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MapasGeograficosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
