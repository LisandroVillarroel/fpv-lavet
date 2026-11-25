import {
  AfterViewInit,
  Component,
  OnInit,
  ViewChild,
  computed,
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
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { combineLatest, map, switchAll } from 'rxjs';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { CatalogoClinicoService } from '@features/mantenedores/catalogo-clinico/catalogo-clinico.service';
import { ICatalogoClinico } from '@features/mantenedores/catalogo-clinico/catalogo-clinico.interface';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { IInventarioInsumo, IMovimientoInventario } from './inventario.interface';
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
    TituloComponentePopup,
  ],
})
export default class InventarioList implements OnInit, AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #inventarioService = inject(InventarioService);
  readonly #catalogoService = inject(CatalogoClinicoService);
  readonly #notificacion = inject(NotificacioAlertnService);
  readonly #dialog = inject(MatDialog);

  readonly _storage = signal(this.#storage.get<loginInterface>('sesion-lavet'));
  readonly empresaId = this._storage()?.user?.empresa?.empresaId || '';
  readonly displayedColumns: string[] = [
    'index',
    'insumo',
    'stock',
    'minimo',
    'costo',
    'estado',
    'opciones',
  ];
  readonly trigger = signal(0);

  readonly inventarioSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#inventarioService.listar(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] },
  );

  readonly dataSource = computed(
    () => new MatTableDataSource<IInventarioInsumo>(this.inventarioSignal()),
  );
  private readonly matPaginatorIntl = inject(MatPaginatorIntl);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  filtroTexto = signal('');

  ngOnInit(): void {
    this.matPaginatorIntl.itemsPerPageLabel = 'Registros por Página';
  }

  ngAfterViewInit(): void {
    this.dataSource().paginator = this.paginator;
    this.dataSource().sort = this.sort;
  }

  aplicarFiltro(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filtroTexto.set(filterValue);
    this.dataSource().filter = filterValue.trim().toLowerCase();
    if (this.dataSource().paginator) {
      this.dataSource().paginator!.firstPage();
    }
  }

  nuevoStock(): void {
    this.#catalogoService.getAll(this.empresaId, 'INSUMO').subscribe((insumos) =>
      this.#dialog
        .open(StockFormDialog, { width: '560px', data: { empresaId: this.empresaId, insumos } })
        .afterClosed()
        .subscribe((ok) => ok && this.trigger.update((v) => v + 1)),
    );
  }

  movimiento(item: IInventarioInsumo): void {
    this.#dialog
      .open(MovimientoFormDialog, {
        width: '560px',
        data: { empresaId: this.empresaId, item },
      })
      .afterClosed()
      .subscribe((ok) => ok && this.trigger.update((v) => v + 1));
  }

  verMovimientos(item: IInventarioInsumo): void {
    if (item.insumo_Id)
      this.#inventarioService
        .movimientos(this.empresaId, item.insumo_Id)
        .subscribe((items) => this.#dialog.open(MovimientosDialog, { width: '680px', data: items }));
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
    <mat-dialog-content>
      <mat-form-field>
        <mat-label>Insumo</mat-label>
        <select matNativeControl [(ngModel)]="form.insumo_Id">
          <option value="">Seleccionar insumo</option>
          <option *ngFor="let item of data.insumos" [value]="item._id">
            {{ item.nombre }} - {{ item.precio }}
          </option>
        </select>
      </mat-form-field>
      <mat-form-field>
        <mat-label>Stock inicial</mat-label>
        <input matInput type="number" [(ngModel)]="form.stock" />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Stock mínimo</mat-label>
        <input matInput type="number" [(ngModel)]="form.stockMinimo" />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Costo unitario</mat-label>
        <input matInput type="number" [(ngModel)]="form.costoUnitario" />
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button color="primary" (click)="guardar()">Guardar</button>
    </mat-dialog-actions>`,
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
    <mat-dialog-content>
      <p>Stock actual: {{ data.item.stock }}</p>
      <mat-form-field>
        <mat-label>Tipo</mat-label>
        <mat-select [(ngModel)]="form.tipo">
          <mat-option value="Entrada">Entrada</mat-option>
          <mat-option value="Salida">Salida</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field>
        <mat-label>Cantidad</mat-label>
        <input matInput type="number" [(ngModel)]="form.cantidad" />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Observación</mat-label>
        <input matInput [(ngModel)]="form.observacion" />
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button color="primary" (click)="guardar()">Aplicar</button>
    </mat-dialog-actions>`,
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
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cerrar</button>
    </mat-dialog-actions>`,
})
class MovimientosDialog {
  readonly data = inject<IMovimientoInventario[]>(MAT_DIALOG_DATA);
}
