import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
  HostListener,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import {
  trigger,
  state,
  style,
  animate,
  transition,
} from '@angular/animations';
import { GroupSelecaoMapasComponent } from '../components/group-selecao-mapas/group-selecao-mapas.component';
import { GraficoEnaComponent } from '../components/grafico-ena/grafico-ena.component';
import { GroupFilterMapasComponent } from '../components/group-filter-mapas/group-filter-mapas.component';
import { GroupSelecaoRainMapasComponent } from '../components/group-selecao-rain-mapas/group-selecao-rain-mapas.component';
import { MaterialModule } from '../../../modules/material.module';
import { MatExpansionModule } from '@angular/material/expansion';
import { NgxEchartsModule } from 'ngx-echarts';
import { GeographicMapsComponent } from '../components/geographic-maps/geographic-maps.component';
import { Map } from '../../../services/ENA/mapas.service';
@Component({
  selector: 'app-analises-ena',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    GroupSelecaoMapasComponent,
    GraficoEnaComponent,
    GroupFilterMapasComponent,
    GroupSelecaoRainMapasComponent,
    MaterialModule,
    MatExpansionModule,
    NgxEchartsModule,
    GeographicMapsComponent,
  ],
  templateUrl: './analise-grafica.component.html',
  styleUrl: './analise-grafica.component.css',

  animations: [
    trigger('componentAnimation', [
      state(
        'visible',
        style({
          opacity: 1,
        })
      ),
      state(
        'hidden',
        style({
          opacity: 0,
          display: 'none',
        })
      ),
      transition('visible => hidden', [animate('300ms ease-out')]),
      transition('hidden => visible', [animate('300ms ease-in')]),
    ]),
  ],
})
export class AnaliseGraficaComponent implements OnInit, AfterViewInit {
  showMapComponent: boolean = true;
  showParameters: boolean = true;
  animationState: string = 'visible';
  dadosGraficoAtual: Map[] = [];
  mapasEscolhidos: Map[] = [];
  showMapsContainer: boolean = false; // New property to control maps visibility
  @ViewChild('parametersBox') parametersBox!: ElementRef;
  @ViewChild('graphicContent') graphicContent!: ElementRef;
  @ViewChild('mapsContent') mapsContent!: ElementRef;
  @ViewChild('topParametersBox') topParametersBox!: ElementRef;
  @ViewChild('graphicContent') graphicContentRef!: ElementRef;
  @ViewChild('mapsContent') mapsContentRef!: ElementRef;

  mapAvailable = true;
  isMapPanelExpanded: boolean = false;
  visibleMapCount: number = 0;
  private resizeTimeout: any;

  // New properties for mobile responsiveness
  isMobileView: boolean = false;
  showMobileFilterMenu: boolean = false;
  showMobileFilterModal: boolean = false;
  screenWidth: number = 0;
  filteredMapas: Map[] = [];

  // Add property to track chart updating state
  chartUpdating: boolean = false;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.checkScreenSize();
  }

  ngAfterViewInit(): void {
    // Initialize view after slight delay
    setTimeout(() => this.updateLayout(), 100);
    this.cdr.detectChanges();
  }

  atualizarGrafico(mapas: Map[]) {
    // Signal that we're starting an update
    this.chartUpdating = true;

    // Small delay for visual feedback before updating the chart
    setTimeout(() => {
      this.dadosGraficoAtual = mapas;

      // Signal the end of updating after a short delay
      setTimeout(() => {
        this.chartUpdating = false;
      }, 500);
    }, 100);
  }

  defineMapasEscolhidos(mapas: Map[]) {
    console.log('defineMapasEscolhidos recebeu', mapas?.length || 0, 'mapas');
    // Ensure we're creating a new array reference to trigger change detection
    this.mapasEscolhidos = [...mapas];
  }

  toggleComponents() {
    this.animationState = 'hidden';

    setTimeout(() => {
      this.showMapComponent = !this.showMapComponent;
      this.animationState = 'visible';
    }, 300);
  }

  toggleFullScreen() {
    this.showParameters = !this.showParameters;

    if (this.parametersBox) {
      this.parametersBox.nativeElement.classList.toggle('hidden');
    }

    if (this.topParametersBox) {
      this.topParametersBox.nativeElement.classList.toggle('hidden');
    }

    if (this.graphicContent) {
      this.graphicContent.nativeElement.classList.toggle('expanded');
    }

    if (this.mapsContent) {
      this.mapsContent.nativeElement.classList.toggle('expanded');
    }
  }

  toggleMapsContainer(): void {
    this.showMapsContainer = !this.showMapsContainer;

    // Reset the panel expansion state when hiding maps
    if (!this.showMapsContainer) {
      this.isMapPanelExpanded = false;
    }

    // Use a short timeout to allow the DOM to update before adjusting the layout
    setTimeout(() => this.updateLayout(), 50);
  }

  // New method to toggle parameters visibility separately
  toggleParameters(): void {
    // For desktop: toggle parameters visibility
    if (!this.isMobileView) {
      this.showParameters = !this.showParameters;

      if (this.parametersBox) {
        this.parametersBox.nativeElement.classList.toggle('hidden');
      }

      if (this.graphicContent) {
        this.graphicContent.nativeElement.classList.toggle('expanded');
      }

      setTimeout(() => this.updateLayout(), 50);
    }
    // For mobile: open the filter modal
    else {
      this.openFilterModal();
    }
  }

  // New methods for mobile filter menu
  toggleMobileFilterMenu(): void {
    this.showMobileFilterMenu = !this.showMobileFilterMenu;
  }

  closeMobileFilterMenu(): void {
    this.showMobileFilterMenu = false;
  }

  // New methods for mobile filter modal
  openFilterModal(): void {
    this.showMobileFilterMenu = false;
    this.showMobileFilterModal = true;
    document.body.style.overflow = 'hidden'; // Prevent body scrolling
  }

  closeFilterModal(): void {
    this.showMobileFilterModal = false;
    document.body.style.overflow = ''; // Restore body scrolling
  }

  applyFilterAndClose(): void {
    // The filter is already applied via the output binding
    // Just close the modal
    this.closeFilterModal();
  }

  /**
   * Update the layout when panels are toggled
   */
  updateLayout(): void {
    const graphsContainer = document.querySelector('.graphs-container');
    const mapsContainer = document.querySelector('.maps-container');
    const allMapCards = document.querySelectorAll('app-geographic-maps');
    const boxGraphicContent = document.querySelector('.boxGraphicContent');
    const parametersBox = document.querySelector('.parameters-b');
    const boxContent = document.querySelector('.boxContent');
    const boxParametersb = document.querySelector('.boxParametersb');

    if (!graphsContainer || !mapsContainer) return;

    if (!this.showMapsContainer) {
      // Maps container is hidden
      graphsContainer.classList.add('no-maps');
      graphsContainer.classList.remove('map-expanded');
      mapsContainer.classList.remove('expanded');

      // Make sure graph takes full height
      if (boxGraphicContent) {
        (boxGraphicContent as HTMLElement).style.height = '100%';
        (boxGraphicContent as HTMLElement).style.minHeight = '400px';
      }

      // Ensure no bottom gap
      if (boxContent) {
        (boxContent as HTMLElement).style.paddingBottom = this.isMobileView
          ? '70px'
          : '10px';
      }

      // Reset the parameters box to its original state
      if (parametersBox) {
        (parametersBox as HTMLElement).style.height = '';
      }

      if (boxParametersb) {
        (boxParametersb as HTMLElement).style.height = '80%';
        (boxParametersb as HTMLElement).style.display = 'flex';
        (boxParametersb as HTMLElement).style.flexDirection = 'column';
      }
    } else {
      // Maps container is visible
      graphsContainer.classList.remove('no-maps');

      if (this.isMapPanelExpanded) {
        // Maps panel is expanded
        graphsContainer.classList.add('map-expanded');
        mapsContainer.classList.add('expanded');

        // Calculate max height for maps grid based on map count
        const mapsGrid = document.querySelector('.geographic-maps-grid');
        if (mapsGrid) {
          const visibleMapCount = allMapCards.length;
          let maxHeight = '32vh'; // Default

          if (visibleMapCount <= 2) {
            maxHeight = '320px'; // Fixed height for 1-2 maps
          } else if (visibleMapCount <= 4) {
            maxHeight = '28vh'; // Smaller height for 3-4 maps
          }

          // For mobile devices, use a smaller fixed height
          if (this.isMobileView) {
            maxHeight = this.screenWidth <= 576 ? '250px' : '280px';
          }

          (mapsGrid as HTMLElement).style.maxHeight = maxHeight;
        }

        // Set graph container to appropriate height
        if (boxGraphicContent) {
          (boxGraphicContent as HTMLElement).style.height = '100%';
        }

        // Ensure parameters box can scroll when needed but doesn't expand unnecessarily
        if (parametersBox) {
          (parametersBox as HTMLElement).style.height = '100%';
          (parametersBox as HTMLElement).style.overflow = 'auto';
        }

        // Make sure boxParametersb has appropriate sizing
        if (boxParametersb) {
          (boxParametersb as HTMLElement).style.height = '';
          (boxParametersb as HTMLElement).style.maxHeight = 'calc(100% - 20px)';
          (boxParametersb as HTMLElement).style.overflowY = 'auto';
        }

        // Reduce bottom padding when expanded
        if (boxContent) {
          (boxContent as HTMLElement).style.paddingBottom = this.isMobileView
            ? '70px'
            : '10px';
        }
      } else {
        // Maps panel is collapsed but visible
        graphsContainer.classList.remove('map-expanded');
        mapsContainer.classList.remove('expanded');

        // Restore normal display for components
        if (boxGraphicContent) {
          (boxGraphicContent as HTMLElement).style.height = '100%';
        }

        // Return parameters box to normal sizing
        if (parametersBox) {
          (parametersBox as HTMLElement).style.height = '';
          (parametersBox as HTMLElement).style.overflow = '';
        }

        // Reset boxParametersb
        if (boxParametersb) {
          (boxParametersb as HTMLElement).style.height = '80%';
          (boxParametersb as HTMLElement).style.maxHeight = '';
          (boxParametersb as HTMLElement).style.overflowY = '';
        }

        // Restore bottom padding
        if (boxContent) {
          (boxContent as HTMLElement).style.paddingBottom = this.isMobileView
            ? '70px'
            : '10px';
        }
      }
    }

    // Force resize chart after layout changes with a slight delay
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 200);
  }

  hasAvailableMaps(): boolean {
    return this.dadosGraficoAtual.length > 0;
  }

  onMapPanelToggle(expanded: boolean): void {
    this.isMapPanelExpanded = expanded;

    // Update layout with slightly longer delay to ensure DOM updates
    setTimeout(() => this.updateLayout(), 100);

    // Trigger another layout refresh after animations complete
    setTimeout(() => {
      this.updateLayout();
      window.dispatchEvent(new Event('resize'));
    }, 400);
  }

  onMapVisibilityChange(isVisible: boolean, map: any): void {
    map.mapAvailable = isVisible;

    // Update layout when map visibility changes to adjust container heights
    setTimeout(() => this.updateLayout(), 50);
  }

  // Simplify the adjustGraphContainerHeight method
  adjustGraphContainerHeight(): void {
    this.updateLayout();
  }

  // Check screen size to determine if we're in mobile view
  private checkScreenSize(): void {
    this.screenWidth = window.innerWidth;
    this.isMobileView = this.screenWidth <= 768;

    // If we switched to mobile while parameters are open, close them
    if (this.isMobileView && !this.showParameters) {
      // For mobile view, make sure floating action button is shown instead
      this.showParameters = true;
      if (this.parametersBox) {
        this.parametersBox.nativeElement.classList.remove('hidden');
      }
      if (this.graphicContent) {
        this.graphicContent.nativeElement.classList.remove('expanded');
      }
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    // Check screen size
    this.checkScreenSize();

    // Close mobile menus when resizing
    if (this.screenWidth > 768) {
      this.showMobileFilterMenu = false;
      this.showMobileFilterModal = false;
    }

    // Resize with slight delay to ensure proper layout calculation
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }
    this.resizeTimeout = setTimeout(() => {
      this.updateLayout();
    }, 100);
  }
}
