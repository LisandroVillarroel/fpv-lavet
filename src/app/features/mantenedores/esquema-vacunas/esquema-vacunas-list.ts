import {
  AfterViewInit,
  Component,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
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

import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { TituloComponente } from '@shared/ui/tituloComponente';
import EsquemaVacunaForm from './esquema-vacuna-form';
import { IEsquemaVacuna } from './esquema-vacuna.interface';
import { EsquemaVacunasService } from './esquema-vacunas.service';

@Component({
  selector: 'app-esquema-vacunas-list',
  standalone: true,
  template: `
    <app-TituloComponente [titulo]="'ESQUEMAS DE VACUNAS'" />

    <section>
      <div class="ml-2 mr-2">
        <mat-form-field class="inputBuscar">
          <mat-icon matPrefix>search</mat-icon>
          <input matInput (keyup)="applyFilter($event)" placeholder="Buscar" />
        </mat-form-field>
      </div>

      <div class="tabla-mantenedor">
        <table
          mat-table
          [dataSource]="dataSource()"
          multiTemplateDataRows
          matSort
          class="tabla-cabecera"
        >
          <ng-container matColumnDef="index">
            <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-index">N°</th>
            <td mat-cell *matCellDef="let row; let i = dataIndex" class="col-index">
              {{ i + 1 + myPaginator.pageIndex * myPaginator.pageSize }}
            </td>
          </ng-container>

          <ng-container matColumnDef="nombre">
            <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-nombre">NOMBRE</th>
            <td mat-cell *matCellDef="let row" class="col-nombre">{{ row.nombre }}</td>
          </ng-container>

          <ng-container matColumnDef="dosis">
            <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-dosis">DOSIS</th>
            <td mat-cell *matCellDef="let row" class="col-dosis">{{ row.dosis?.length }} dosis</td>
          </ng-container>

          <ng-container matColumnDef="estado">
            <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-estado">ESTADO</th>
            <td mat-cell *matCellDef="let row" class="col-estado">{{ row.estado }}</td>
          </ng-container>

          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef class="col-acciones">ACCIONES</th>
            <td mat-cell *matCellDef="let row" class="col-acciones">
              <button
                mat-icon-button
                (click)="editar(row)"
                matTooltip="Editar"
              >
                <mat-icon>edit</mat-icon>
              </button>
              <button
                mat-icon-button
                color="warn"
                (click)="eliminar(row._id)"
                matTooltip="Eliminar"
              >
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns()"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns()"></tr>
        </table>

        <mat-paginator
          #myPaginator
          [pageSizeOptions]="[10, 25, 50]"
          pageSize="10"
          showFirstLastButtons
        ></mat-paginator>
      </div>

      <div class="btn-agregar">
        <button mat-raised-button color="primary" (click)="agregar()">
          <mat-icon>add</mat-icon>
          Agregar Esquema
        </button>
      </div>
    </section>
  `,
  styleUrls: ['./esquema-vacunas-list.scss'],
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatPaginatorModule,
    MatSortModule,
    MatTooltipModule,
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    TituloComponente,
  ],
})
export default class EsquemaVacunasList implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) myPaginator!: MatPaginator;
  @ViewChild(MatSort) mySort!: MatSort;

  private readonly dialog = inject(MatDialog);
  private readonly esquemaVacunasService = inject(EsquemaVacunasService);
  private readonly storage = inject(StorageService);
  private readonly notificacion = inject(NotificacioAlertnService);

  readonly displayedColumns = signal(['index', 'nombre', 'dosis', 'estado', 'acciones']);
  readonly esquemass = toSignal(
    this.esquemaVacunasService.getAll(this.obtenerEmpresaId()),
    {
      initialValue: [],
    },
  );
  readonly dataSource = signal(new MatTableDataSource<IEsquemaVacuna>());

  ngOnInit(): void {
    this.refrescardatos();
  }

  ngAfterViewInit(): void {
    this.dataSource().paginator = this.myPaginator;
    this.dataSource().sort = this.mySort;
  }

  refrescardatos(): void {
    this.esquemaVacunasService.getAll(this.obtenerEmpresaId()).subscribe((res) => {
      this.dataSource().data = res;
    });
  }

  obtenerEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource().filter = filterValue.trim().toLowerCase();
  }

  agregar(): void {
    this.dialog
      .open(EsquemaVacunaForm, {
        data: { empresa_Id: this.obtenerEmpresaId() },
        disableClose: false,
        width: '600px',
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.refrescardatos();
        }
      });
  }

  editar(esquema: IEsquemaVacuna): void {
    this.dialog
      .open(EsquemaVacunaForm, {
        data: esquema,
        disableClose: false,
        width: '600px',
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.refrescardatos();
        }
      });
  }

  eliminar(id?: string): void {
    if (!id) return;

    this.notificacion.confirmacionSelectiva('¿Deseas eliminar este esquema?', 'Esta acción no se puede deshacer').then((confirmed: boolean) => {
      if (confirmed) {
        this.esquemaVacunasService.delete(id).subscribe({
          next: () => {
            this.notificacion.success('Esquema eliminado correctamente', '');
            this.refrescardatos();
          },
          error: () => {
            this.notificacion.error('Error al eliminar el esquema', '');
          },
        });
      }
    });
  }
}
