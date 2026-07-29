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
import { combineLatest, map, switchAll } from 'rxjs';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { IMascota } from './mascota.interface';
import { MascotasService } from './mascotas.service';
import MascotaForm from './mascota-form';
import { TituloComponente } from '@shared/ui/tituloComponente';

@Component({
  selector: 'app-mascotas-list',
  standalone: true,
  templateUrl: './mascotas-list.html',
  styleUrls: ['./mascotas-list.scss'],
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
export default class MascotasList implements AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #mascotasService = inject(MascotasService);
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
  readonly mascotasSi = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#mascotasService.obtenerPorEmpresa(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] as IMascota[] },
  );

  readonly dataSource = new MatTableDataSource<IMascota>(this.mascotasSi());

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    effect(() => {
      this.dataSource.data = this.mascotasSi();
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
    const dialogRef = this.dialog.open(MascotaForm, {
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

  editar(mascota: IMascota): void {
    const dialogRef = this.dialog.open(MascotaForm, {
      maxWidth: '98vw',
      maxHeight: '98vh',
      height: '95%',
      width: '80%',
      position: { top: '2%' },
      panelClass: 'full-screen-modal',
      data: {
        modo: 'editar',
        mascota,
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

  eliminar(mascota: IMascota): void {
    if (confirm('¿Está seguro de eliminar esta mascota?')) {
      this.#mascotasService.eliminar(mascota._id ?? '').subscribe({
        next: () => this.recargarTabla(),
        error: () => {},
      });
    }
  }

  private recargarTabla(): void {
    this.trigger.update((value) => value + 1);
  }
}
