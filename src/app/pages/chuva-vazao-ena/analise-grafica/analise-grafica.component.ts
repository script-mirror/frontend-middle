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

  // New property to handle multiple charts
  chartsData: Array<{ agrupamentoValor: string; dadosGrafico: Map[] }> = [];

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

  mapsContainerHeight: number = 40; // Altura inicial do container de mapas (em %)
  graphsContainerHeight: number = 60; // Altura inicial do container de gráficos (em %)
  private isResizing: boolean = false; // Estado de redimensionamento
  private startY: number = 0; // Posição inicial do mouse
  private startMapsHeight: number = 0; // Altura inicial do container de mapas

  // Add these properties
  showGlobalLegend = false;
  legendItems = [
    { color: '#e1ffff', label: '0 - 1 mm' },
    { color: '#b3f0fb', label: '1 - 5 mm' },
    { color: '#95d2f9', label: '5 - 10 mm' },
    { color: '#2585f0', label: '10 - 15 mm' },
    { color: '#0c68ce', label: '15 - 20 mm' },
    { color: '#73fd8b', label: '20 - 25 mm' },
    { color: '#39d52b', label: '25 - 30 mm' },
    { color: '#3ba933', label: '30 - 40 mm' },
    { color: '#ffe67b', label: '40 - 50 mm' },
    { color: '#FFBD4A', label: '50 - 75 mm' },
    { color: '#fd5c22', label: '75 - 100 mm' },
    { color: '#B91D22', label: '100 - 150 mm' },
    { color: '#F7596F', label: '150 - 200 mm' },
    { color: '#a9a9a9', label: '> 200 mm' },
    { color: 'transparent', label: 'Sem dados' },
  ]; // Default legend items

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.checkScreenSize();
  }

  ngAfterViewInit(): void {
    // Initialize view after slight delay
    setTimeout(() => this.updateLayout(), 100);
    this.cdr.detectChanges();
  }

  atualizarGrafico(
    chartsData: Array<{ agrupamentoValor: string; dadosGrafico: Map[] }>
  ) {
    // Signal that we're starting an update
    this.chartUpdating = true;

    // Small delay for visual feedback before updating the charts
    setTimeout(() => {
      this.chartsData = chartsData;

      // Keep the old dadosGraficoAtual for backward compatibility with maps
      this.dadosGraficoAtual =
        chartsData.length > 0 ? chartsData[0].dadosGrafico : [];

      // Signal the end of updating after a short delay
      setTimeout(() => {
        this.chartUpdating = false;
      }, 500);
    }, 100);
  }

  defineMapasEscolhidos(mapas: Map[]) {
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

    if (!this.showMapsContainer) {
      // Ocultar completamente o container de mapas e liberar todo o espaço para o gráfico
      this.isMapPanelExpanded = false;
      this.mapsContainerHeight = 0;
      this.graphsContainerHeight = 100;

      // Importante: Definir display: none para maps-container via DOM para garantir que não ocupe espaço
      const mapsContainer = document.querySelector('.maps-container');
      if (mapsContainer) {
        (mapsContainer as HTMLElement).style.display = 'none';
      }
    } else {
      // Exibir o container de mapas com altura padrão e o painel inicialmente fechado
      // Alterando para que o painel inicie fechado, diferentemente do comportamento anterior
      this.isMapPanelExpanded = false; // Iniciar com o painel fechado
      this.mapsContainerHeight = 10; // Altura reduzida quando fechado
      this.graphsContainerHeight = 90;

      // Restaurar display para maps-container
      const mapsContainer = document.querySelector('.maps-container');
      if (mapsContainer) {
        (mapsContainer as HTMLElement).style.display = 'block';
      }
    }

    // Use setTimeout para garantir que as alterações de DOM sejam aplicadas antes de atualizar o layout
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

      // Garantir que o container de mapas não ocupe espaço
      if (mapsContainer) {
        mapsContainer.classList.remove('expanded');
        (mapsContainer as HTMLElement).style.display = 'none';
        (mapsContainer as HTMLElement).style.height = '0';
      }

      // Make sure graph takes full height and width
      if (boxGraphicContent) {
        (boxGraphicContent as HTMLElement).style.height = '100%';
        (boxGraphicContent as HTMLElement).style.width = '100%';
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
      if (mapsContainer) {
        (mapsContainer as HTMLElement).style.display = 'block';
        (mapsContainer as HTMLElement).style.height = '';
      }

      graphsContainer.classList.remove('no-maps');

      if (this.isMapPanelExpanded) {
        // Maps panel is expanded
        graphsContainer.classList.add('map-expanded');
        mapsContainer.classList.add('expanded');

        // Calculate max height for maps grid based on map count and container height
        const mapsGrid = document.querySelector('.geographic-maps-grid');
        if (mapsGrid) {
          // Calcular altura dinâmica baseada na altura do container
          const viewportHeight = window.innerHeight;
          const mapsContainerHeight =
            document.querySelector('.maps-container')?.clientHeight || 0;
          const headerHeight =
            document.querySelector('.mat-expansion-panel-header')
              ?.clientHeight || 48;

          // Converter para vh
          const mapsHeightVh = (mapsContainerHeight / viewportHeight) * 100;
          const headerHeightVh = (headerHeight / viewportHeight) * 100;

          // Altura disponível para o grid
          const gridHeightVh = mapsHeightVh - headerHeightVh - 4; // 4vh para margens/padding

          // Aplicar altura responsiva
          (mapsGrid as HTMLElement).style.maxHeight = `${gridHeightVh}vh`;
          (mapsGrid as HTMLElement).style.height = `${gridHeightVh}vh`;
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

        // Ajustar o box de filtros também
        this.adjustFilterBoxSize(this.mapsContainerHeight);
      } else {
        // Maps panel is collapsed but visible
        // Não remover a classe map-expanded para manter o espaço reservado para o cabeçalho do painel
        // graphsContainer?.classList.remove('map-expanded');

        // Ao invés disso, aplicar uma classe específica para o estado contraído
        graphsContainer?.classList.add('map-collapsed');
        mapsContainer?.classList.remove('expanded');
        mapsContainer?.classList.add('collapsed-header-only');

        // Ajustar altura para manter apenas o cabeçalho visível
        const header = document.querySelector('.mat-expansion-panel-header');
        if (header && mapsContainer) {
          const headerHeight = header.clientHeight;
          (mapsContainer as HTMLElement).style.height = `${
            headerHeight + 16
          }px`; // Header height + padding
        }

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

    const resizableDivider = document.querySelector('.resizable-divider');

    if (resizableDivider && this.showMapsContainer && this.isMapPanelExpanded) {
      // Ensure divider is visible and positioned correctly
      (resizableDivider as HTMLElement).style.display = 'flex';
      (resizableDivider as HTMLElement).style.zIndex = '500';
    }

    if (this.showMapsContainer && this.isMapPanelExpanded) {
      // Ensure parameters box never collapses below the size needed for buttons
      const filterButtons = document.querySelector('.filter-buttons-container');
      if (filterButtons && boxParametersb) {
        const minHeight = filterButtons.clientHeight + 60; // Add space for padding
        (boxParametersb as HTMLElement).style.minHeight = `${minHeight}px`;
      }
    }
  }

  hasAvailableMaps(): boolean {
    return this.dadosGraficoAtual.length > 0;
  }

  onMapPanelToggle(expanded: boolean): void {
    this.isMapPanelExpanded = expanded;

    if (!expanded) {
      // Quando o painel for contraído, apenas esconda o conteúdo do mapa,
      // mas mantenha o container visível para que o usuário possa expandir novamente
      const mapsGrid = document.querySelector('.geographic-maps-grid');
      if (mapsGrid) {
        (mapsGrid as HTMLElement).style.maxHeight = '0';
        (mapsGrid as HTMLElement).style.height = '0';
      }

      // Reduzir o tamanho do container de mapas, mas não zerar completamente
      this.mapsContainerHeight = 10; // Altura mínima para manter o cabeçalho visível
      this.graphsContainerHeight = 90;

      // Garantir que o container de mapas permanece visível, apenas contraído
      const mapsContainer = document.querySelector('.maps-container');
      if (mapsContainer) {
        (mapsContainer as HTMLElement).style.display = 'block';
      }
    } else {
      // Quando o painel for expandido, restaura os tamanhos padrão
      this.mapsContainerHeight = 40;
      this.graphsContainerHeight = 60;

      // Ajustar altura do conteúdo do expansion panel quando for expandido
      setTimeout(() => {
        this.adjustMapContentHeight(this.mapsContainerHeight);
      }, 50);
    }

    // Atualizar o layout após a alteração
    setTimeout(() => this.updateLayout(), 50);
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

  startResizing(event: MouseEvent): void {
    this.isResizing = true;
    this.startY = event.clientY;
    this.startMapsHeight = this.mapsContainerHeight;

    window.addEventListener('mousemove', this.onResizing.bind(this));
    window.addEventListener('mouseup', this.stopResizing.bind(this));
  }

  onResizing(event: MouseEvent): void {
    if (!this.isResizing) return;

    // Impedir seleção de texto durante o redimensionamento
    event.preventDefault();

    const deltaY = event.clientY - this.startY;
    const containerHeight =
      document.querySelector('.boxContent')?.clientHeight || 0;
    const parametersBHeight =
      document.querySelector('.parameters-b')?.clientHeight || 0;

    // Calcular a nova altura do container de mapas
    const newMapsHeight =
      (((this.startMapsHeight * containerHeight) / 100 + deltaY) /
        containerHeight) *
      100;

    // Limite mínimo e máximo para o mapa (10% a 75%)
    // Limitando a 75% para sempre deixar espaço para o gráfico e parâmetros
    if (newMapsHeight >= 10 && newMapsHeight <= 75) {
      this.mapsContainerHeight = newMapsHeight;
      this.graphsContainerHeight = 100 - newMapsHeight;

      // Ajustar a altura do conteúdo do mat-expansion-panel para acompanhar o redimensionamento
      this.adjustMapContentHeight(newMapsHeight);

      // Ajustar tamanhos dos componentes de filtro quando o container de mapas fica muito grande
      this.adjustFilterBoxSize(newMapsHeight);

      this.cdr.detectChanges();
    }

    // Verificar se o mouse está perto dos limites da tela
    const viewportHeight = window.innerHeight;
    const mouseBottomMargin = viewportHeight - event.clientY;

    if (mouseBottomMargin < 50) {
      // Se o mouse estiver muito próximo da borda inferior, interromper o redimensionamento
      this.stopResizing();
      return;
    }
  }

  // Adicionar um método para ajustar o tamanho do box de filtros
  adjustFilterBoxSize(mapsHeightPercent: number): void {
    const parametersB = document.querySelector('.parameters-b');
    const boxParametersb = document.querySelector('.boxParametersb');

    if (!parametersB || !boxParametersb) return;

    // Quando o mapa ocupa mais de 50% da altura, começa a ajustar o tamanho dos filtros
    if (mapsHeightPercent > 50) {
      const availableHeight = (100 - mapsHeightPercent) * 0.9; // 90% do espaço restante
      const maxHeight = Math.max(50, availableHeight); // Pelo menos 50% de altura

      // Ajustar altura máxima da boxParametersb
      (boxParametersb as HTMLElement).style.maxHeight = `${maxHeight}vh`;

      // Adicionar scrolling se necessário
      (boxParametersb as HTMLElement).style.overflowY = 'auto';
    } else {
      // Restabelecer valores padrão
      (boxParametersb as HTMLElement).style.maxHeight = '';
      (boxParametersb as HTMLElement).style.height = '80%';
    }
  }

  // Modificar o método adjustMapContentHeight para ser mais dinâmico
  adjustMapContentHeight(mapsHeightPercent: number): void {
    const mapsGrid = document.querySelector('.geographic-maps-grid');
    const expansionPanel = document.querySelector(
      '.maps-accordion mat-expansion-panel'
    );
    const expansionPanelContent = document.querySelector(
      '.maps-accordion .mat-expansion-panel-content'
    );

    if (!mapsGrid || !expansionPanel || !expansionPanelContent) return;

    // Calcular altura do container de mapas em viewport height
    const containerHeight =
      document.querySelector('.boxContent')?.clientHeight || 0;
    const viewportHeight = window.innerHeight;
    const mapsContainerPixelHeight =
      (containerHeight * mapsHeightPercent) / 100;
    const mapsHeightVh = (mapsContainerPixelHeight / viewportHeight) * 100;

    // Subtrair altura do header do panel
    const headerHeight = 48; // altura do mat-expansion-panel-header em pixels
    const headerHeightVh = (headerHeight / viewportHeight) * 100;

    // Calcular altura disponível para o grid
    const gridHeightVh = mapsHeightVh - headerHeightVh - 4; // 4vh para margens/padding

    // Aplicar altura dinâmica ao grid de mapas
    (mapsGrid as HTMLElement).style.maxHeight = `${gridHeightVh}vh`;
    (mapsGrid as HTMLElement).style.height = `${gridHeightVh}vh`;

    // Ajustar a altura do conteúdo do expansion panel
    (
      expansionPanelContent as HTMLElement
    ).style.maxHeight = `${mapsHeightVh}vh`;
  }

  stopResizing(): void {
    if (!this.isResizing) return;

    this.isResizing = false;

    // Garantir que a altura do expansion panel content seja ajustada após o término do redimensionamento
    this.adjustMapContentHeight(this.mapsContainerHeight);

    // Remover listeners após o término do redimensionamento
    window.removeEventListener('mousemove', this.onResizing.bind(this));
    window.removeEventListener('mouseup', this.stopResizing.bind(this));

    // Forçar atualização do layout depois do redimensionamento terminar
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
  }

  startResizingTouch(event: TouchEvent): void {
    event.preventDefault(); // Prevent scrolling while resizing

    this.isResizing = true;

    // Use the first touch point
    if (event.touches.length > 0) {
      this.startY = event.touches[0].clientY;
      this.startMapsHeight = this.mapsContainerHeight;

      // Add touch event listeners
      window.addEventListener('touchmove', this.onResizingTouch.bind(this), {
        passive: false,
      });
      window.addEventListener('touchend', this.stopResizingTouch.bind(this));
      window.addEventListener('touchcancel', this.stopResizingTouch.bind(this));
    }
  }

  onResizingTouch(event: TouchEvent): void {
    if (!this.isResizing) return;

    event.preventDefault(); // Prevent scrolling while resizing

    if (event.touches.length > 0) {
      const touch = event.touches[0];
      const deltaY = touch.clientY - this.startY;
      const containerHeight =
        document.querySelector('.boxContent')?.clientHeight || 0;

      // Calculate the new height of the maps container
      const newMapsHeight =
        (((this.startMapsHeight * containerHeight) / 100 + deltaY) /
          containerHeight) *
        100;

      // Ensure heights are within acceptable limits
      if (newMapsHeight >= 10 && newMapsHeight <= 80) {
        this.mapsContainerHeight = newMapsHeight;
        this.graphsContainerHeight = 100 - this.mapsContainerHeight;

        // Adjust the height of the mat-expansion-panel content
        this.adjustMapContentHeight(newMapsHeight);

        this.cdr.detectChanges();
      }

      // Check if touch is trying to go beyond container boundaries
      const boxContentEl = document.querySelector('.boxContent');
      if (boxContentEl) {
        const boundingRect = boxContentEl.getBoundingClientRect();
        const bottomBound = boundingRect.bottom - 30; // safety margin

        if (touch.clientY > bottomBound) {
          // Stop resizing if touch tries to go beyond the lower limit
          this.stopResizingTouch();
          return;
        }
      }
    }
  }

  stopResizingTouch(): void {
    if (!this.isResizing) return;

    this.isResizing = false;

    // Ensure expansion panel content height is adjusted after resizing ends
    this.adjustMapContentHeight(this.mapsContainerHeight);

    // Remove touch event listeners
    window.removeEventListener('touchmove', this.onResizingTouch.bind(this));
    window.removeEventListener('touchend', this.stopResizingTouch.bind(this));
    window.removeEventListener(
      'touchcancel',
      this.stopResizingTouch.bind(this)
    );

    // Force layout update after resizing ends
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
  }

  // Add this method to toggle the global legend
  toggleGlobalLegend(event?: any) {
    if (event) {
      event.stopPropagation();
    }
    this.showGlobalLegend = !this.showGlobalLegend;
  }
}
