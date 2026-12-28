import {
  AfterViewInit,
  Component,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { crearTablaPaginada } from '@shared/ui/tabla-paginada';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { combineLatest, map, switchAll } from 'rxjs';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { TituloComponente } from '@shared/ui/tituloComponente';
import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';
import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import {
  IArticuloInventario,
  ICategoriaInventario,
  IMovimientoArticulo,
} from './inventario.interface';
import { InventarioService } from './inventario.service';

@Component({
  selector: 'app-inventario-list',
  standalone: true,
  templateUrl: './inventario-list.html',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    TituloComponente,
  ],
})
export default class InventarioList implements AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #inventarioService = inject(InventarioService);
  readonly #notificacion = inject(NotificacioAlertnService);
  readonly #dialog = inject(MatDialog);

  readonly _storage = signal(this.#storage.get<loginInterface>('sesion-lavet'));
  readonly empresaId = this._storage()?.user?.empresa?.empresaId || '';
  readonly displayedColumns: string[] = [
    'index',
    'categoria',
    'nombreProducto',
    'cantidad',
    'minimo',
    'costo',
    'precioVenta',
    'estado',
    'opciones',
  ];
  readonly trigger = signal(0);

  readonly articulosSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#inventarioService.listarArticulos(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] },
  );

  readonly dataSource = crearTablaPaginada<IArticuloInventario>(this.articulosSignal);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  filtroTexto = signal('');

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  aplicarFiltro(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filtroTexto.set(filterValue);
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  nuevoProducto(): void {
    this.#inventarioService.listarCategorias(this.empresaId).subscribe((categorias) =>
      this.#dialog
        .open(ArticuloFormDialog, {
          width: '600px',
          panelClass: 'full-screen-modal',
          data: { empresaId: this.empresaId, categorias, editar: false },
        })
        .afterClosed()
        .subscribe((ok) => ok && this.trigger.update((v) => v + 1)),
    );
  }

  editarProducto(articulo: IArticuloInventario): void {
    this.#inventarioService.listarCategorias(this.empresaId).subscribe((categorias) =>
      this.#dialog
        .open(ArticuloFormDialog, {
          width: '600px',
          panelClass: 'full-screen-modal',
          data: { empresaId: this.empresaId, categorias, articulo, editar: true },
        })
        .afterClosed()
        .subscribe((ok) => ok && this.trigger.update((v) => v + 1)),
    );
  }

  movimiento(articulo: IArticuloInventario): void {
    this.#dialog
      .open(MovimientoArticuloDialog, {
        width: '560px',
        data: { empresaId: this.empresaId, articulo },
      })
      .afterClosed()
      .subscribe((ok) => ok && this.trigger.update((v) => v + 1));
  }

  verMovimientos(articulo: IArticuloInventario): void {
    if (articulo._id)
      this.#inventarioService
        .movimientosArticulo(this.empresaId, articulo._id)
        .subscribe((items) =>
          this.#dialog.open(MovimientosArticuloDialog, { width: '680px', data: items }),
        );
  }

  formatearMoneda(valor?: number): string {
    const monto = Number(valor ?? 0);
    return `$${new Intl.NumberFormat('es-CL').format(Number.isFinite(monto) ? monto : 0)}`;
  }
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    TituloComponentePopup,
  ],
  styles: `
    mat-dialog-content.campos-articulo {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
      padding: 1.5rem 0.5rem 0.5rem;
    }

    .observacion {
      grid-column: 1 / -1;
    }

    @media (max-width: 768px) {
      mat-dialog-content.campos-articulo {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
  template: `<app-TituloComponentePopup
      [titulo]="data.editar ? 'Editar Artículo' : 'Agregar Artículo'"
    />
    <mat-dialog-content class="campos-articulo">
      <mat-form-field>
        <mat-label>Categoría</mat-label>
        <mat-select
          [ngModel]="articuloModel().categoriaInventario_Id ?? ''"
          (ngModelChange)="actualizarCampo('categoriaInventario_Id', $event)"
        >
          <mat-option value="">Seleccionar categoría</mat-option>
          <mat-option *ngFor="let cat of data.categorias" [value]="cat._id">
            {{ cat.nombre }}
          </mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field>
        <mat-label>Nombre del Producto</mat-label>
        <input
          matInput
          [ngModel]="articuloModel().nombreProducto ?? ''"
          (ngModelChange)="actualizarCampo('nombreProducto', $event)"
        />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Cantidad</mat-label>
        <input
          matInput
          type="number"
          [ngModel]="articuloModel().cantidad ?? 0"
          (ngModelChange)="actualizarCampo('cantidad', $event)"
        />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Stock Mínimo</mat-label>
        <input
          matInput
          type="number"
          [ngModel]="articuloModel().stockMinimo ?? 0"
          (ngModelChange)="actualizarCampo('stockMinimo', $event)"
        />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Costo Unitario</mat-label>
        <input
          matInput
          [ngModel]="formatearMonedaInput(articuloModel().costoUnitario)"
          (ngModelChange)="actualizarCampo('costoUnitario', parseMoneda($event))"
        />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Precio de Venta</mat-label>
        <input
          matInput
          [ngModel]="formatearMonedaInput(articuloModel().precioVenta)"
          (ngModelChange)="actualizarCampo('precioVenta', parseMoneda($event))"
        />
      </mat-form-field>
      <mat-form-field class="observacion">
        <mat-label>Observación</mat-label>
        <input
          matInput
          [ngModel]="articuloModel().observacion ?? ''"
          (ngModelChange)="actualizarCampo('observacion', $event)"
        />
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button color="primary" (click)="guardar()">
        {{ data.editar ? 'Actualizar' : 'Guardar' }}
      </button>
    </mat-dialog-actions>`,
})
class ArticuloFormDialog {
  private readonly service = inject(InventarioService);
  private readonly ref = inject(MatDialogRef<ArticuloFormDialog>);
  readonly data = inject<{
    empresaId: string;
    categorias: ICategoriaInventario[];
    articulo?: IArticuloInventario;
    editar: boolean;
  }>(MAT_DIALOG_DATA);
  readonly articuloModel = signal<Partial<IArticuloInventario>>({
    empresa_Id: this.data.empresaId,
    cantidad: 0,
    stockMinimo: 0,
    costoUnitario: 0,
    precioVenta: 0,
    ...(this.data.articulo || {}),
  });

  actualizarCampo<K extends keyof IArticuloInventario>(
    campo: K,
    valor: IArticuloInventario[K],
  ): void {
    this.articuloModel.update((prev) => ({ ...prev, [campo]: valor }));
  }

  formatearMonedaInput(valor?: number): string {
    const monto = Number(valor ?? 0);
    return `$${new Intl.NumberFormat('es-CL').format(Number.isFinite(monto) ? monto : 0)}`;
  }

  parseMoneda(valor: string): number {
    const limpio = String(valor ?? '').replace(/[^\d-]/g, '');
    const numero = Number(limpio);
    return Number.isFinite(numero) ? numero : 0;
  }

  guardar(): void {
    const articulo = this.articuloModel();
    if (this.data.editar && articulo._id) {
      this.service
        .actualizarArticulo(articulo._id, articulo)
        .subscribe(() => this.ref.close(true));
    } else {
      this.service.guardarArticulo(articulo).subscribe(() => this.ref.close(true));
    }
  }
}

@Component({
  standalone: true,
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `<h2 mat-dialog-title>Movimiento de Inventario</h2>
    <mat-dialog-content>
      <p>Cantidad actual: {{ data.articulo.cantidad }}</p>
      <mat-form-field>
        <mat-label>Tipo</mat-label>
        <mat-select
          [ngModel]="movimientoModel().tipo"
          (ngModelChange)="actualizarCampo('tipo', $event)"
        >
          <mat-option value="Entrada">Entrada</mat-option>
          <mat-option value="Salida">Salida</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field>
        <mat-label>Cantidad</mat-label>
        <input
          matInput
          type="number"
          [ngModel]="movimientoModel().cantidad ?? 0"
          (ngModelChange)="actualizarCampo('cantidad', $event)"
        />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Motivo</mat-label>
        <input
          matInput
          [ngModel]="movimientoModel().motivo ?? ''"
          (ngModelChange)="actualizarCampo('motivo', $event)"
        />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Observación</mat-label>
        <input
          matInput
          [ngModel]="movimientoModel().observacion ?? ''"
          (ngModelChange)="actualizarCampo('observacion', $event)"
        />
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button color="primary" (click)="guardar()">Aplicar</button>
    </mat-dialog-actions>`,
})
class MovimientoArticuloDialog {
  private readonly service = inject(InventarioService);
  private readonly ref = inject(MatDialogRef<MovimientoArticuloDialog>);
  readonly data = inject<{ empresaId: string; articulo: IArticuloInventario }>(MAT_DIALOG_DATA);
  readonly movimientoModel = signal<Partial<IMovimientoArticulo>>({
    empresa_Id: this.data.empresaId,
    articuloInventario_Id: this.data.articulo._id,
    tipo: 'Entrada',
    cantidad: 1,
  });

  actualizarCampo<K extends keyof IMovimientoArticulo>(
    campo: K,
    valor: IMovimientoArticulo[K],
  ): void {
    this.movimientoModel.update((prev) => ({ ...prev, [campo]: valor }));
  }

  guardar(): void {
    this.service.moverArticulo(this.movimientoModel()).subscribe(() => this.ref.close(true));
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  styles: `
    .movimiento-item {
      border: 1px solid #e6d3db;
      border-radius: 0.75rem;
      padding: 0.75rem;
      margin-bottom: 0.75rem;
    }

    .movimiento-linea {
      margin: 0.125rem 0;
    }
  `,
  template: `<h2 mat-dialog-title>Movimientos</h2>
    <mat-dialog-content>
      @for (item of data; track item._id) {
        <div class="movimiento-item">
          <p class="movimiento-linea">
            <strong>{{ item.tipo }}</strong
            >: {{ item.cantidad }} | {{ item.cantidadAnterior }} -> {{ item.cantidadPosterior }}
          </p>
          <p class="movimiento-linea">
            <strong>Fecha:</strong> {{ item.fechaHora_Crea | date: 'dd/MM/yyyy HH:mm' }}
          </p>
          <p class="movimiento-linea">
            <strong>Motivo:</strong> {{ item.motivo || 'Sin motivo' }}
          </p>
          <p class="movimiento-linea">
            <strong>Observación:</strong> {{ item.observacion || 'Sin observación' }}
          </p>
        </div>
      }
      @if (!data.length) {
        <p>Sin movimientos registrados.</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cerrar</button>
    </mat-dialog-actions>`,
})
class MovimientosArticuloDialog {
  readonly data = inject<IMovimientoArticulo[]>(MAT_DIALOG_DATA);
}
