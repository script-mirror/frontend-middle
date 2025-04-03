import { Component, Input } from '@angular/core';
import { Map } from '../../../../services/ENA/mapas.service';
@Component({
  selector: 'app-geographic-maps',
  standalone: true,
  imports: [],
  templateUrl: './geographic-maps.component.html',
  styleUrl: './geographic-maps.component.css',
})
export class GeographicMapsComponent {
  @Input() map!: Map;
}
