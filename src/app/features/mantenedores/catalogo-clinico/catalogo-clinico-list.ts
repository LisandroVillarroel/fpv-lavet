import { CommonModule } from '@angular/common';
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

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { TituloComponente } from '@shared/ui/tituloComponente';
import { CatalogoClinicoService } from './catalogo-clinico.service';
import { ICatalogoClinico } from './catalogo-clinico.interface';

function nombreTipoCatalogo(row: ICatalogoClinico): string {
  const tipo = row.tipoCatalogoClinico_Id;
  return typeof tipo === 'string' ? tipo : (tipo?.nombre ?? '');
}
import { CatalogoClinicoPopupComponent } from './catalogo-clinico-popup';
import { CatalogoClinicoConsultarPopupComponent } from './catalogo-clinico-consultar-popup';

@Component({
  selector: 'app-catalogo-clinico-list',
  standalone: true,
  template: `
    <app-TituloComponente [titulo]="'CATÁLOGO CLÍNICO'" />
    <section>
      <div class="ml-2 mr-2">
        <mat-form-field class="inputBuscar">
          <mat-icon matPrefix>search</mat-icon>
          <input matInput (keyup)="applyFilter($event)" placeholder="Buscar" />
        </mat-form-field>
      </div>
      <div class="tabla-mantenedor">
        <table mat-table [dataSource]="dataSource()" matSort class="tabla-cabecera">
          <ng-container matColumnDef="index">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>N°</th>
            <td mat-cell *matCellDef="let row; let i = dataIndex">
              {{ i + 1 + myPaginator.pageIndex * myPaginator.pageSize }}
            </td>
          </ng-container>

          <ng-container matColumnDef="tipo">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>TIPO</th>
            <td mat-cell *matCellDef="let row">{{ nombreTipo(row) }}</td>
          </ng-container>

          <ng-container matColumnDef="codigo">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>CÓDIGO</th>
            <td mat-cell *matCellDef="let row">{{ row.codigo }}</td>
          </ng-container>

          <ng-container matColumnDef="nombre">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>NOMBRE</th>
            <td mat-cell *matCellDef="let row">{{ row.nombre }}</td>
          </ng-container>

          <ng-container matColumnDef="precio">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>PRECIO</th>
            <td mat-cell *matCellDef="let row">{{ row.precio ?? 0 }}</td>
          </ng-container>

          <ng-container matColumnDef="estado">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>ESTADO</th>
            <td mat-cell *matCellDef="let row">{{ row.estado }}</td>
          </ng-container>

          <ng-container matColumnDef="opciones">
            <th mat-header-cell *matHeaderCellDef class="opciones-header">
              <button matTooltip="Agregar" mat-icon-button class="nuevo" (click)="agregar()">
                <mat-icon>add</mat-icon>
              </button>
            </th>
            <td mat-cell *matCellDef="let row" class="acciones-cell">
              <button matTooltip="Consultar" mat-icon-button class="tabla" (click)="consultar(row)">
                <mat-icon>visibility</mat-icon>
              </button>
              <button matTooltip="Modificar" mat-icon-button class="tabla" (click)="editar(row)">
                <mat-icon>edit</mat-icon>
              </button>
              <button matTooltip="Eliminar" mat-icon-button class="tabla" (click)="eliminar(row)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
        </table>
        <mat-paginator #myPaginator [pageSizeOptions]="[10, 20, 30, 100]"></mat-paginator>
      </div>
    </section>
  `,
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
  readonly catalogosSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#catalogoClinicoService.getAll(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] },
  );

  readonly dataSource = computed(
    () => new MatTableDataSource<ICatalogoClinico>(this.catalogosSignal()),
  );

  private readonly matPaginatorIntl = inject(MatPaginatorIntl);
  readonly dialog = inject(MatDialog);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('myPaginator') myPaginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.matPaginatorIntl.itemsPerPageLabel = 'Registros por Página';
  }

  ngAfterViewInit(): void {
    this.dataSource().paginator = this.paginator;
    this.dataSource().sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource().filter = filterValue.trim().toLowerCase();
    this.dataSource().paginator?.firstPage();
  }

  nombreTipo(row: ICatalogoClinico): string {
    return nombreTipoCatalogo(row);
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
}
