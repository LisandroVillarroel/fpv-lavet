import { AfterViewInit, Component, ViewChild, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { combineLatest, map, switchAll } from 'rxjs';

import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { TituloComponente } from '@shared/ui/tituloComponente';
import { crearTablaPaginada } from '@shared/ui/tabla-paginada';
import { ICategoriaProducto } from './categoria-producto.interface';
import { CategoriaProductoPopupComponent } from './categoria-producto-popup';
import { CategoriaProductoService } from './categoria-producto.service';

@Component({
  selector: 'app-categoria-producto-list',
  standalone: true,
  templateUrl: './categoria-producto-list.html',
  imports: [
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
export default class CategoriaProductoList implements AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #categoriaProductoService = inject(CategoriaProductoService);
  readonly #notificacion = inject(NotificacioAlertnService);
  readonly #dialog = inject(MatDialog);

  readonly _storage = signal(this.#storage.get<loginInterface>('sesion-lavet'));
  readonly empresaId = this._storage()?.user?.empresa?.empresaId || '';
  readonly displayedColumns: string[] = ['index', 'nombre', 'descripcion', 'estado', 'opciones'];
  readonly trigger = signal(0);
  readonly categoriasSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#categoriaProductoService.getAll(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] as ICategoriaProducto[] },
  );
  readonly dataSource = crearTablaPaginada<ICategoriaProducto>(this.categoriasSignal);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  agregar(enterAnimationDuration: string = '800ms', exitAnimationDuration: string = '500ms'): void {
    const dialogRef = this.#dialog.open(CategoriaProductoPopupComponent, {
      width: '600px',
      data: { empresa_Id: this.empresaId },
      enterAnimationDuration,
      exitAnimationDuration,
      panelClass: 'full-screen-modal',
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.trigger.update((value) => value + 1);
      }
    });
  }

  editar(
    categoria: ICategoriaProducto,
    enterAnimationDuration: string = '800ms',
    exitAnimationDuration: string = '500ms',
  ): void {
    const dialogRef = this.#dialog.open(CategoriaProductoPopupComponent, {
      width: '600px',
      data: { ...categoria, empresa_Id: this.empresaId },
      enterAnimationDuration,
      exitAnimationDuration,
      panelClass: 'full-screen-modal',
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.trigger.update((value) => value + 1);
      }
    });
  }

  async eliminar(categoria: ICategoriaProducto): Promise<void> {
    const respuesta = await this.#notificacion.confirmacionSelectiva(
      'CATEGORÍA PRODUCTO',
      '¿Está seguro de eliminar esta categoría de producto?',
      'Eliminar',
      'Cancelar',
    );
    if (!respuesta || !categoria._id) {
      return;
    }

    this.#categoriaProductoService.remove(categoria._id, this.empresaId).subscribe({
      next: () => {
        this.trigger.update((value) => value + 1);
      },
      error: () => {},
    });
  }
}
