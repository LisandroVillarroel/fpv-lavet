import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  DestroyRef,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { combineLatest, map, switchAll } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { TituloComponente } from '@shared/ui/tituloComponente';
import { CatalogoClinicoService } from './catalogo-clinico.service';
import { ICatalogoClinico } from './catalogo-clinico.interface';
import { TipoCatalogoClinicoService } from './../tipos-catalogo-clinico/tipo-catalogo-clinico.service';
import { ITipoCatalogoClinico } from './../tipos-catalogo-clinico/tipo-catalogo-clinico.interface';
import { CatalogoClinicoPopupComponent } from './catalogo-clinico-popup';
import { CatalogoClinicoConsultarPopupComponent } from './catalogo-clinico-consultar-popup';

@Component({
  selector: 'app-catalogo-clinico-list',
  standalone: true,
  templateUrl: './catalogo-clinico-list.html',
  imports: [
    CommonModule,
    MatDialogModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    ReactiveFormsModule,
    FormsModule,
    TituloComponente,
  ],
})
export default class CatalogoClinicoList implements OnInit, AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #catalogoClinicoService = inject(CatalogoClinicoService);
  readonly #tipoCatalogoService = inject(TipoCatalogoClinicoService);
  readonly #destroyRef = inject(DestroyRef);
  readonly notificacion = inject(NotificacioAlertnService);

  readonly _storage = signal(this.#storage.get<loginInterface>('sesion-lavet'));
  readonly empresaId = this._storage()?.user?.empresa?.empresaId || '';
  readonly displayedColumns: string[] = [
    'index',
    'tipo',
    'codigo',
    'nombre',
    'precio',
    'estado',
    'opciones',
  ];
  readonly trigger = signal(0);

  // Cargar tipos de catálogo
  readonly tiposCatalogo = toSignal(this.#tipoCatalogoService.getAll(this.empresaId), {
    initialValue: [] as ITipoCatalogoClinico[],
  });

  readonly catalogosSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#catalogoClinicoService.getAll(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] },
  );

  // Enriquecer datos con nombres de tipos
  readonly catalogosEnriquecidos = computed(() => {
    const tipos = this.tiposCatalogo();
    const catalogos = this.catalogosSignal();

    return catalogos.map((cat) => ({
      ...cat,
      _tipoNombre:
        typeof cat.tipoCatalogoClinico_Id === 'string'
          ? (tipos.find((t) => t._id === cat.tipoCatalogoClinico_Id)?.nombre ??
            cat.tipoCatalogoClinico_Id)
          : ((cat.tipoCatalogoClinico_Id as any)?.nombre ?? ''),
    }));
  });

  // Crear dataSource una sola vez
  dataSource = new MatTableDataSource<ICatalogoClinico>([]);

  private readonly matPaginatorIntl = inject(MatPaginatorIntl);
  readonly dialog = inject(MatDialog);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('myPaginator') myPaginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.matPaginatorIntl.itemsPerPageLabel = 'Registros por Página';
    
    // Actualizar datos cuando cambien los catálogos enriquecidos
    toObservable(this.catalogosEnriquecidos)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(data => {
        this.dataSource.data = data;
      });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Personalizar la función de filtrado
    this.dataSource.filterPredicate = (data: ICatalogoClinico, filter: string) => {
      const filterLower = filter.toLowerCase();
      return (
        (data.nombre && data.nombre.toLowerCase().includes(filterLower)) ||
        (data.codigo && data.codigo.toLowerCase().includes(filterLower)) ||
        (data.descripcion && data.descripcion.toLowerCase().includes(filterLower)) ||
        (data.estado && data.estado.toLowerCase().includes(filterLower)) ||
        ((data as any)._tipoNombre && (data as any)._tipoNombre.toLowerCase().includes(filterLower))
      );
    };

    // Personalizar la comparación de números para ordenamiento
    this.dataSource.sortingDataAccessor = (item: ICatalogoClinico, sortHeaderId: string) => {
      switch (sortHeaderId) {
        case 'precio':
          return item.precio ?? 0;
        case 'nombre':
          return item.nombre ?? '';
        case 'codigo':
          return item.codigo ?? '';
        case 'tipo':
          return (item as any)._tipoNombre ?? '';
        case 'estado':
          return item.estado ?? '';
        default:
          return '';
      }
    };
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  nombreTipo(row: ICatalogoClinico): string {
    return (row as any)._tipoNombre || '';
  }

  agregar(): void {
    const dialogRef = this.dialog.open(CatalogoClinicoPopupComponent, {
      width: '720px',
      data: { empresa_Id: this.empresaId },
      panelClass: 'full-screen-modal',
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.trigger.update((value) => value + 1);
      }
    });
  }

  editar(item: ICatalogoClinico): void {
    const dialogRef = this.dialog.open(CatalogoClinicoPopupComponent, {
      width: '720px',
      data: { ...item, empresa_Id: this.empresaId },
      panelClass: 'full-screen-modal',
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.trigger.update((value) => value + 1);
      }
    });
  }

  consultar(item: ICatalogoClinico): void {
    this.dialog.open(CatalogoClinicoConsultarPopupComponent, {
      width: '520px',
      data: item,
      panelClass: 'full-screen-modal',
    });
  }

  async eliminar(item: ICatalogoClinico) {
    const respuesta = await this.notificacion.confirmacionSelectiva(
      'CATÁLOGO CLÍNICO',
      '¿Está seguro de eliminar este registro?',
      'Eliminar',
      'Cancelar',
    );

    if (!respuesta || !item._id) {
      return;
    }

    this.#catalogoClinicoService.remove(item._id).subscribe({
      next: () => this.trigger.update((value) => value + 1),
      error: () => undefined,
    });
  }

  formatearPrecio(precio?: number): string {
    if (!precio) return '$0';
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(precio);
  }
}
