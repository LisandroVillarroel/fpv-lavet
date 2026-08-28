import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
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
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { CatalogoClinicoService } from '@features/mantenedores/catalogo-clinico/catalogo-clinico.service';
import { ICatalogoClinico } from '@features/mantenedores/catalogo-clinico/catalogo-clinico.interface';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { IInventarioInsumo, IMovimientoInventario } from './inventario.interface';
import { InventarioService } from './inventario.service';

@Component({
  selector: 'app-inventario-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    TituloComponentePopup,
  ],
  template: `
    <app-TituloComponentePopup [titulo]="'INVENTARIO DE INSUMOS'" />
    <section class="inventario-page">
      <div class="inventario-toolbar">
        <mat-form-field appearance="outline"
          ><mat-icon matPrefix>search</mat-icon><mat-label>Buscar</mat-label
          ><input
            matInput
            placeholder="Buscar insumo"
            title="Buscar insumo"
            (input)="filtrar($event)"
        /></mat-form-field>
        <button mat-flat-button color="primary" (click)="nuevoStock()">
          <mat-icon>add</mat-icon> Nuevo stock
        </button>
      </div>
      <table mat-table [dataSource]="inventario()">
        <ng-container matColumnDef="insumo"
          ><th mat-header-cell *matHeaderCellDef>INSUMO</th>
          <td mat-cell *matCellDef="let item">
            {{ item.insumo?.nombre || item.insumo_Id }}
          </td></ng-container
        >
        <ng-container matColumnDef="stock"
          ><th mat-header-cell *matHeaderCellDef>STOCK</th>
          <td mat-cell *matCellDef="let item" [class.stock-bajo]="item.stock <= item.stockMinimo">
            {{ item.stock }}
          </td></ng-container
        >
        <ng-container matColumnDef="minimo"
          ><th mat-header-cell *matHeaderCellDef>MÍNIMO</th>
          <td mat-cell *matCellDef="let item">{{ item.stockMinimo }}</td></ng-container
        >
        <ng-container matColumnDef="costo"
          ><th mat-header-cell *matHeaderCellDef>COSTO UNITARIO</th>
          <td mat-cell *matCellDef="let item">{{ item.costoUnitario }}</td></ng-container
        >
        <ng-container matColumnDef="estado"
          ><th mat-header-cell *matHeaderCellDef>ESTADO</th>
          <td mat-cell *matCellDef="let item">
            {{ item.stock <= item.stockMinimo ? 'Stock bajo' : 'Disponible' }}
          </td></ng-container
        >
        <ng-container matColumnDef="acciones"
          ><th mat-header-cell *matHeaderCellDef>ACCIONES</th>
          <td mat-cell *matCellDef="let item">
            <button mat-icon-button matTooltip="Registrar movimiento" (click)="movimiento(item)">
              <mat-icon>swap_vert</mat-icon></button
            ><button mat-icon-button matTooltip="Ver movimientos" (click)="verMovimientos(item)">
              <mat-icon>history</mat-icon>
            </button>
          </td></ng-container
        >
        <tr mat-header-row *matHeaderRowDef="columnas"></tr>
        <tr mat-row *matRowDef="let row; columns: columnas"></tr>
      </table>
    </section>
  `,
  styles: [
    `
      .inventario-page {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1rem;
      }
      .inventario-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
      }
      table {
        width: 100%;
      }
      .stock-bajo {
        color: var(--mat-sys-error);
        font-weight: 700;
      }
      @media (max-width: 700px) {
        .inventario-toolbar {
          align-items: stretch;
          flex-direction: column;
        }
      }
    `,
  ],
})
export default class InventarioList {
  private readonly storage = inject(StorageService);
  private readonly service = inject(InventarioService);
  private readonly catalogoService = inject(CatalogoClinicoService);
  private readonly dialog = inject(MatDialog);
  readonly empresaId =
    this.storage.get<loginInterface>('sesion-lavet')?.user?.empresa?.empresaId || '';
  readonly columnas = ['insumo', 'stock', 'minimo', 'costo', 'estado', 'acciones'];
  readonly inventario = signal<IInventarioInsumo[]>([]);
  private registros: IInventarioInsumo[] = [];

  constructor() {
    this.cargar();
  }
  cargar(): void {
    if (this.empresaId)
      this.service.listar(this.empresaId).subscribe((items) => {
        this.registros = items;
        this.inventario.set(items);
      });
  }
  filtrar(event: Event): void {
    const termino = (event.target as HTMLInputElement).value.toLowerCase().trim();
    this.inventario.set(
      this.registros.filter((item) =>
        (item.insumo?.nombre || item.insumo_Id).toLowerCase().includes(termino),
      ),
    );
  }
  nuevoStock(): void {
    this.catalogoService.getAll(this.empresaId, 'INSUMO').subscribe((insumos) =>
      this.dialog
        .open(StockFormDialog, { width: '560px', data: { empresaId: this.empresaId, insumos } })
        .afterClosed()
        .subscribe((ok) => ok && this.cargar()),
    );
  }
  movimiento(item: IInventarioInsumo): void {
    this.dialog
      .open(MovimientoFormDialog, { width: '560px', data: { empresaId: this.empresaId, item } })
      .afterClosed()
      .subscribe((ok) => ok && this.cargar());
  }
  verMovimientos(item: IInventarioInsumo): void {
    if (item.insumo_Id)
      this.service
        .movimientos(this.empresaId, item.insumo_Id)
        .subscribe((items) => this.dialog.open(MovimientosDialog, { width: '680px', data: items }));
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
    MatButtonModule,
  ],
  template: `<h2 mat-dialog-title>Nuevo stock</h2>
    <mat-dialog-content
      ><mat-form-field
        ><mat-label>Insumo</mat-label
        ><select matNativeControl [(ngModel)]="form.insumo_Id">
          <option value="">Seleccionar insumo</option>
          <option *ngFor="let item of data.insumos" [value]="item._id">
            {{ item.nombre }} - {{ item.precio }}
          </option>
        </select></mat-form-field
      ><mat-form-field
        ><mat-label>Stock inicial</mat-label
        ><input matInput type="number" [(ngModel)]="form.stock" /></mat-form-field
      ><mat-form-field
        ><mat-label>Stock mínimo</mat-label
        ><input matInput type="number" [(ngModel)]="form.stockMinimo" /></mat-form-field
      ><mat-form-field
        ><mat-label>Costo unitario</mat-label
        ><input
          matInput
          type="number"
          [(ngModel)]="form.costoUnitario" /></mat-form-field></mat-dialog-content
    ><mat-dialog-actions align="end"
      ><button mat-button mat-dialog-close>Cancelar</button
      ><button mat-flat-button color="primary" (click)="guardar()">
        Guardar
      </button></mat-dialog-actions
    >`,
})
class StockFormDialog {
  private readonly service = inject(InventarioService);
  private readonly ref = inject(MatDialogRef<StockFormDialog>);
  readonly data = inject<{ empresaId: string; insumos: ICatalogoClinico[] }>(MAT_DIALOG_DATA);
  readonly form: Partial<IInventarioInsumo> = {
    empresa_Id: this.data.empresaId,
    stock: 0,
    stockMinimo: 0,
    costoUnitario: 0,
  };
  guardar(): void {
    this.service.guardar(this.form).subscribe(() => this.ref.close(true));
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
  template: `<h2 mat-dialog-title>Movimiento de inventario</h2>
    <mat-dialog-content
      ><p>Stock actual: {{ data.item.stock }}</p>
      <mat-form-field
        ><mat-label>Tipo</mat-label
        ><mat-select [(ngModel)]="form.tipo"
          ><mat-option value="Entrada">Entrada</mat-option
          ><mat-option value="Salida">Salida</mat-option></mat-select
        ></mat-form-field
      ><mat-form-field
        ><mat-label>Cantidad</mat-label
        ><input matInput type="number" [(ngModel)]="form.cantidad" /></mat-form-field
      ><mat-form-field
        ><mat-label>Observación</mat-label
        ><input matInput [(ngModel)]="form.observacion" /></mat-form-field></mat-dialog-content
    ><mat-dialog-actions align="end"
      ><button mat-button mat-dialog-close>Cancelar</button
      ><button mat-flat-button color="primary" (click)="guardar()">
        Aplicar
      </button></mat-dialog-actions
    >`,
})
class MovimientoFormDialog {
  private readonly service = inject(InventarioService);
  private readonly ref = inject(MatDialogRef<MovimientoFormDialog>);
  readonly data = inject<{ empresaId: string; item: IInventarioInsumo }>(MAT_DIALOG_DATA);
  readonly form: Partial<IMovimientoInventario> = {
    empresa_Id: this.data.empresaId,
    insumo_Id: this.data.item.insumo_Id,
    tipo: 'Entrada',
    cantidad: 1,
  };
  guardar(): void {
    this.service.mover(this.form).subscribe(() => this.ref.close(true));
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `<h2 mat-dialog-title>Movimientos</h2>
    <mat-dialog-content>
      @for (item of data; track item._id) {
        <p>
          <strong>{{ item.tipo }}</strong
          >: {{ item.cantidad }} | {{ item.stockAnterior }} -> {{ item.stockPosterior }} |
          {{ item.fechaHora_Crea | date: 'dd/MM/yyyy HH:mm' }}
        </p>
      }
      @if (!data.length) {
        <p>Sin movimientos registrados.</p>
      }</mat-dialog-content
    ><mat-dialog-actions align="end"
      ><button mat-button mat-dialog-close>Cerrar</button></mat-dialog-actions
    >`,
})
class MovimientosDialog {
  readonly data = inject<IMovimientoInventario[]>(MAT_DIALOG_DATA);
}
