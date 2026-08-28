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
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TituloComponente } from '@shared/ui/tituloComponente';
import { combineLatest, map, switchAll } from 'rxjs';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import Swal from 'sweetalert2';
import { ITipoAtencion } from './tipo-atencion.interface';
import TipoAtencionForm from './tipo-atencion-form';
import { TiposAtencionService } from './tipos-atencion.service';
import { TipoAtencionConsultarPopupComponent } from './tipo-atencion-consultar-popup';

@Component({
  selector: 'app-tipos-atencion-list',
  standalone: true,
  template: `
    <app-TituloComponente [titulo]="'TIPOS DE ATENCIÓN'" />
    <section>
      <div class="ml-2 mr-2">
        <mat-form-field class="inputBuscar">
          <mat-icon matPrefix>search</mat-icon>
          <input matInput (keyup)="aplicarFiltro($event)" placeholder="Buscar" />
        </mat-form-field>
      </div>
      <div class="tabla-mantenedor">
        <table mat-table [dataSource]="dataSource()" matSort class="tabla-cabecera">
          <ng-container matColumnDef="index"
            ><th mat-header-cell *matHeaderCellDef>N°</th>
            <td mat-cell *matCellDef="let row; let i = dataIndex">
              {{ i + 1 + myPaginator.pageIndex * myPaginator.pageSize }}
            </td></ng-container
          >
          <ng-container matColumnDef="nombre">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>NOMBRE</th>
            <td mat-cell *matCellDef="let item">{{ item.nombre }}</td>
          </ng-container>

          <ng-container matColumnDef="descripcion">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>DESCRIPCIÓN</th>
            <td mat-cell *matCellDef="let item">{{ item.descripcion || '-' }}</td>
          </ng-container>

          <ng-container matColumnDef="estado"
            ><th mat-header-cell *matHeaderCellDef mat-sort-header>ESTADO</th>
            <td mat-cell *matCellDef="let item">{{ item.estado }}</td></ng-container
          >
          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef class="opciones-header">
              <button matTooltip="Agregar" mat-icon-button class="nuevo" (click)="nuevo()">
                <mat-icon>add</mat-icon>
              </button>
            </th>
            <td mat-cell *matCellDef="let item" class="acciones-cell">
              <button
                matTooltip="Consultar"
                mat-icon-button
                class="tabla"
                (click)="consultar(item)"
              >
                <mat-icon>visibility</mat-icon>
              </button>
              <button matTooltip="Modificar" mat-icon-button class="tabla" (click)="editar(item)">
                <mat-icon>edit</mat-icon>
              </button>
              <button matTooltip="Eliminar" mat-icon-button class="tabla" (click)="eliminar(item)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columnas"></tr>
          <tr mat-row *matRowDef="let row; columns: columnas"></tr>
        </table>
        <mat-paginator #myPaginator [pageSizeOptions]="[10, 20, 30, 100]"></mat-paginator>
      </div>
    </section>
  `,
  styleUrls: ['./tipos-atencion-list.scss'],
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatTooltipModule,
    TituloComponente,
  ],
})
export default class TiposAtencionList implements OnInit, AfterViewInit {
  private readonly service = inject(TiposAtencionService);
  private readonly storage = inject(StorageService);
  private readonly dialog = inject(MatDialog);

  readonly tiposAtencion = signal<ITipoAtencion[]>([]);
  readonly columnas = ['index', 'nombre', 'descripcion', 'estado', 'acciones'];
  readonly trigger = signal(0);
  readonly dataSource = computed(() => new MatTableDataSource<ITipoAtencion>(this.tiposAtencion()));
  private readonly matPaginatorIntl = inject(MatPaginatorIntl);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.matPaginatorIntl.itemsPerPageLabel = 'Registros por Página';
    this.cargar();
  }

  ngAfterViewInit(): void {
    this.dataSource().paginator = this.paginator;
    this.dataSource().sort = this.sort;
  }

  private obtenerEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  cargar(): void {
    const empresaId = this.obtenerEmpresaId();
    if (!empresaId) {
      this.tiposAtencion.set([]);
      return;
    }

    this.service.getAll(empresaId).subscribe((items) => {
      this.tiposAtencion.set(items);
      this.dataSource().paginator = this.paginator;
      this.dataSource().sort = this.sort;
    });
  }

  aplicarFiltro(event: Event): void {
    this.dataSource().filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSource().paginator?.firstPage();
  }

  nuevo(): void {
    this.dialog
      .open(TipoAtencionForm, { width: '540px' })
      .afterClosed()
      .subscribe((ok) => ok && this.cargar());
  }

  editar(item: ITipoAtencion): void {
    this.dialog
      .open(TipoAtencionForm, { width: '540px', data: item })
      .afterClosed()
      .subscribe((ok) => ok && this.cargar());
  }

  consultar(item: ITipoAtencion): void {
    this.dialog.open(TipoAtencionConsultarPopupComponent, {
      width: '520px',
      data: item,
      panelClass: 'full-screen-modal',
    });
  }

  eliminar(item: ITipoAtencion): void {
    if (!item._id) {
      return;
    }

    Swal.fire({
      title: 'Eliminar tipo de atención',
      text: `¿Deseas eliminar \"${item.nombre}\"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.service.remove(item._id as string).subscribe(() => this.cargar());
    });
  }
}
