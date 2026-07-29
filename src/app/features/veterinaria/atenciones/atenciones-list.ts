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
import { combineLatest, map, switchAll } from 'rxjs';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { IAtencion } from './atencion.interface';
import { AtencionesService } from './atenciones.service';
import AtencionForm from './atencion-form';
import { TituloComponente } from '@shared/ui/tituloComponente';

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
  readonly dialog = inject(MatDialog);

  readonly session = this.#storage.get<loginInterface>('sesion-lavet');
  readonly empresaId = this.session?.user?.empresa?.empresaId || '';
  readonly displayedColumns: string[] = [
    'index',
    'mascota',
    'propietario',
    'fechaAtencion',
    'tipoAtencion',
    'diagnostico',
    'valor',
    'opciones',
  ];

  readonly atencionesTrigger = signal(0);
  readonly atencionesSi = toSignal(
    combineLatest([toObservable(this.atencionesTrigger)]).pipe(
      map(() => this.#atencionesService.obtenerPorEmpresa(this.empresaId)),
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
    effect(() => {
      this.dataSource.data = this.atencionesSi();
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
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
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.recargarTabla();
      }
    });
  }

  editar(atencion: IAtencion): void {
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
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.recargarTabla();
      }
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
}
