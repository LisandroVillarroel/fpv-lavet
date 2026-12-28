import { AfterViewInit, Component, ViewChild, effect, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule, DatePipe, CurrencyPipe, SlicePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest, map, switchAll } from 'rxjs';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { IAtencion } from './atencion.interface';
import { AtencionesService } from './atenciones.service';
import AtencionForm from './atencion-form';
import { AtencionView } from './atencion-view';
import { TituloComponente } from '@shared/ui/tituloComponente';
import { NotificacioAlertnService } from '@shared/servicios/notificacionAlert';

@Component({
  selector: 'app-atenciones-list',
  standalone: true,
  templateUrl: './atenciones-list.html',
  styleUrls: ['./atenciones-list.scss'],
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
    FormsModule,
    TituloComponente,
    DatePipe,
    CurrencyPipe,
    SlicePipe,
  ],
})
export default class AtencionesList implements AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #atencionesService = inject(AtencionesService);
  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);
  readonly #notificacion = inject(NotificacioAlertnService);
  readonly dialog = inject(MatDialog);

  readonly session = this.#storage.get<loginInterface>('sesion-lavet');
  readonly empresaId = this.session?.user?.empresa?.empresaId || '';
  readonly queryParams = toSignal(
    this.#route.queryParamMap.pipe(
      map((params) => ({
        ficha: params.get('ficha') ?? '',
        fichaId: params.get('fichaId') ?? '',
      })),
    ),
    {
      initialValue: {
        ficha: this.#route.snapshot.queryParamMap.get('ficha') ?? '',
        fichaId: this.#route.snapshot.queryParamMap.get('fichaId') ?? '',
      },
    },
  );
  readonly searchValue = signal(this.queryParams().ficha);
  readonly fichaIdFiltro = signal(this.queryParams().fichaId);
  readonly fichaNombreContexto = signal(this.queryParams().ficha);
  readonly displayedColumns: string[] = [
    'index',
    'ficha',
    'fechaAtencion',
    'tipoAtencion',
    'diagnostico',
    'valor',
    'opciones',
  ];

  readonly atencionesTrigger = signal(0);
  readonly atencionesSi = toSignal(
    combineLatest([toObservable(this.atencionesTrigger)]).pipe(
      map(() =>
        this.fichaIdFiltro()
          ? this.#atencionesService.obtenerPorFicha(this.fichaIdFiltro())
          : this.#atencionesService.obtenerPorEmpresa(this.empresaId),
      ),
      switchAll(),
    ),
    {
      initialValue: [] as IAtencion[],
    },
  );
  readonly dataSource = new MatTableDataSource<IAtencion>(this.atencionesSi());

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    this.dataSource.filterPredicate = (data, filter) => {
      const criteria = JSON.parse(filter || '{"search":"","fichaId":""}') as {
        search: string;
        fichaId: string;
      };

      const matchesFicha = !criteria.fichaId || data.ficha_Id === criteria.fichaId;
      if (!matchesFicha) {
        return false;
      }

      if (!criteria.search) {
        return true;
      }

      const searchable = [data.fichaNombre, data.tipoAtencion, data.diagnostico, data.motivo]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(criteria.search);
    };

    effect(() => {
      const params = this.queryParams();
      this.searchValue.set(params.ficha);
      this.fichaIdFiltro.set(params.fichaId);
      this.fichaNombreContexto.set(params.ficha);
    });

    effect(() => {
      this.dataSource.data = this.atencionesSi();
      this.actualizarFiltro();

      if (this.dataSource.paginator) {
        this.dataSource.paginator.firstPage();
      }
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchValue.set(filterValue);
    this.actualizarFiltro();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  limpiarFiltroFicha(): void {
    this.fichaIdFiltro.set('');
    this.searchValue.set('');
    this.actualizarFiltro();
    this.#router.navigate(['/', 'veterinaria', 'atenciones']);
  }

  agregar(): void {
    const dialogRef = this.dialog.open(AtencionForm, {
      maxWidth: '98vw',
      maxHeight: '98vh',
      height: '95%',
      width: '80%',
      position: { top: '2%' },
      panelClass: 'full-screen-modal',
      data: {
        modo: 'agregar',
        empresaId: this.empresaId,
        usuarioLogueado: this.session?.user,
        ...(this.fichaIdFiltro()
          ? {
              atencion: {
                ficha_Id: this.fichaIdFiltro(),
              },
              fichaNombre: this.fichaNombreContexto(),
            }
          : {}),
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.recargarTabla();
      }
    });
  }

  editar(atencion: IAtencion): void {
    const atencionId = atencion._id?.trim();
    if (!atencionId) {
      this.#notificacion.error('Atención', 'No se encontró el identificador de la atención.');
      return;
    }

    this.#atencionesService.obtenerPorId(atencionId).subscribe({
      next: (atencionCompleta) => {
        if (!atencionCompleta) {
          this.#notificacion.error('Atención', 'No se pudo cargar la atención para editar.');
          return;
        }

        this.abrirDialogoEdicion(atencionCompleta);
      },
      error: (error: unknown) => {
        const mensaje = error instanceof Error
          ? error.message
          : 'No se pudo cargar la atención para editar.';
        this.#notificacion.error('Atención', mensaje);
      },
    });
  }

  private abrirDialogoEdicion(atencion: IAtencion): void {
    const dialogRef = this.dialog.open(AtencionForm, {
      maxWidth: '98vw',
      maxHeight: '98vh',
      height: '95%',
      width: '80%',
      position: { top: '2%' },
      panelClass: 'full-screen-modal',
      data: {
        modo: 'editar',
        atencion,
        empresaId: this.empresaId,
        usuarioLogueado: this.session?.user,
        fichaNombre: atencion.fichaNombre,
        tutorNombre: atencion.fichaTutorNombre,
        especieNombre: atencion.fichaEspecieNombre,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.recargarTabla();
      }
    });
  }

  verDetalle(atencion: IAtencion): void {
    const atencionId = atencion._id?.trim();
    if (!atencionId) {
      this.#notificacion.error('Atención', 'No se encontró el identificador de la atención.');
      return;
    }

    this.#atencionesService.obtenerPorId(atencionId).subscribe({
      next: (atencionCompleta) => {
        if (!atencionCompleta) {
          this.#notificacion.error('Atención', 'No se pudo cargar el detalle de la atención.');
          return;
        }

        this.dialog.open(AtencionView, {
          width: '1280px',
          maxWidth: '98vw',
          maxHeight: '94vh',
          data: { atencion: atencionCompleta },
          disableClose: false,
          autoFocus: false,
        });
      },
      error: (error: unknown) => {
        const mensaje = error instanceof Error
          ? error.message
          : 'No se pudo cargar el detalle de la atención.';
        this.#notificacion.error('Atención', mensaje);
      },
    });
  }

  eliminar(atencion: IAtencion): void {
    if (confirm('¿Está seguro de eliminar esta atención?')) {
      this.#atencionesService.eliminar(atencion._id ?? '').subscribe({
        next: () => this.recargarTabla(),
        error: () => {},
      });
    }
  }

  private recargarTabla(): void {
    this.atencionesTrigger.update((value) => value + 1);
  }

  private actualizarFiltro(): void {
    this.dataSource.filter = JSON.stringify({
      search: this.searchValue().trim().toLowerCase(),
      fichaId: this.fichaIdFiltro(),
    });
  }
}
