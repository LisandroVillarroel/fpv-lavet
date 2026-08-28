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
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { combineLatest, map, switchAll } from 'rxjs';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { IFicha } from './ficha.interface';
import { FichasService } from './fichas.service';
import FichaForm from './ficha-form';
import AtencionForm from '@features/veterinaria/atenciones/atencion-form';
import { TituloComponente } from '@shared/ui/tituloComponente';

@Component({
  selector: 'app-fichas-list',
  standalone: true,
  templateUrl: './fichas-list.html',
  styleUrls: ['./fichas-list.scss'],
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
  ],
})
export default class FichasList implements AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #fichasService = inject(FichasService);
  readonly #router = inject(Router);
  readonly dialog = inject(MatDialog);

  readonly session = this.#storage.get<loginInterface>('sesion-lavet');
  readonly empresaId = this.session?.user?.empresa?.empresaId || '';

  readonly displayedColumns: string[] = [
    'index',
    'nombre',
    'propietario',
    'especie',
    'raza',
    'genero',
    'peso',
    'opciones',
  ];

  readonly trigger = signal(0);
  readonly fichasSi = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#fichasService.obtenerPorEmpresa(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] as IFicha[] },
  );

  readonly dataSource = new MatTableDataSource<IFicha>(this.fichasSi());

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    effect(() => {
      this.dataSource.data = this.fichasSi();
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
    const dialogRef = this.dialog.open(FichaForm, {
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

  editar(ficha: IFicha): void {
    const dialogRef = this.dialog.open(FichaForm, {
      maxWidth: '98vw',
      maxHeight: '98vh',
      height: '95%',
      width: '80%',
      position: { top: '2%' },
      panelClass: 'full-screen-modal',
      data: {
        modo: 'editar',
        ficha,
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

  registrarAtencion(ficha: IFicha): void {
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
        atencion: {
          ficha_Id: ficha._id ?? '',
        },
        fichaNombre: ficha.nombre,
        propietarioNombre: ficha.propietarioNombre,
        especieNombre: ficha.especieNombre,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.#router.navigate(['/', 'veterinaria', 'atenciones'], {
          queryParams: { ficha: ficha.nombre, fichaId: ficha._id ?? '' },
        });
      }
    });
  }

  eliminar(ficha: IFicha): void {
    if (confirm('¿Está seguro de eliminar esta ficha?')) {
      this.#fichasService.eliminar(ficha._id ?? '').subscribe({
        next: () => this.recargarTabla(),
        error: () => {},
      });
    }
  }

  private recargarTabla(): void {
    this.trigger.update((value) => value + 1);
  }
}
