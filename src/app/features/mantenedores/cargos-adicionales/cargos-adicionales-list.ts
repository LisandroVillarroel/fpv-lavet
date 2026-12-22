import {
  AfterViewInit,
  Component,
  ViewChild,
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
import { crearTablaPaginada } from '@shared/ui/tabla-paginada';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { combineLatest, map, switchAll } from 'rxjs';

import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { TituloComponente } from '@shared/ui/tituloComponente';
import CargoAdicionalForm from './cargo-adicional-form';
import { ICargoAdicional } from './cargo-adicional.interface';
import { CargosAdicionalesService } from './cargos-adicionales.service';

@Component({
  selector: 'app-cargos-adicionales-list',
  standalone: true,
  template: `
    <app-TituloComponente [titulo]="'TIPOS DE CARGO ADICIONAL'" />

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
          [dataSource]="dataSource"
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

          <ng-container matColumnDef="descripcion">
            <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-nombre">
              DESCRIPCIÓN
            </th>
            <td mat-cell *matCellDef="let row" class="col-nombre">{{ row.descripcion }}</td>
          </ng-container>

          <ng-container matColumnDef="estado">
            <th mat-header-cell *matHeaderCellDef mat-sort-header class="col-estado">ESTADO</th>
            <td mat-cell *matCellDef="let row" class="col-estado">{{ row.estado }}</td>
          </ng-container>

          <ng-container matColumnDef="opciones">
            <th mat-header-cell *matHeaderCellDef class="col-opciones opciones-header">
              <button matTooltip="Agregar" mat-icon-button class="nuevo" (click)="agregar()">
                <mat-icon>add</mat-icon>
              </button>
            </th>
            <td mat-cell *matCellDef="let row" class="col-opciones opciones-cell">
              <button matTooltip="Modificar" mat-icon-button class="tabla" (click)="editar(row)">
                <mat-icon>edit</mat-icon>
              </button>
              <button matTooltip="Eliminar" mat-icon-button class="tabla" (click)="eliminar(row)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr
            mat-row
            *matRowDef="let row; columns: displayedColumns"
            class="example-element-row"
          ></tr>
        </table>

        <mat-paginator #myPaginator [pageSizeOptions]="[10, 20, 30, 100]"></mat-paginator>
      </div>
    </section>
  `,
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
export default class CargosAdicionalesList implements AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #cargosAdicionalesService = inject(CargosAdicionalesService);
  readonly notificacion = inject(NotificacioAlertnService);
  readonly dialog = inject(MatDialog);

  readonly _storage = signal(this.#storage.get<loginInterface>('sesion-lavet'));
  readonly empresaId = this._storage()?.user?.empresa?.empresaId || '';
  readonly displayedColumns: string[] = ['index', 'nombre', 'descripcion', 'estado', 'opciones'];
  readonly trigger = signal(0);
  readonly cargosAdicionalesSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#cargosAdicionalesService.getAll(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] as ICargoAdicional[] },
  );
  readonly dataSource = crearTablaPaginada<ICargoAdicional>(this.cargosAdicionalesSignal);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    const dataSource = this.dataSource;
    dataSource.filter = filterValue.trim().toLowerCase();
    if (dataSource.paginator) {
      dataSource.paginator.firstPage();
    }
  }

  agregar(enterAnimationDuration: string = '800ms', exitAnimationDuration: string = '500ms'): void {
    const dialogRef = this.dialog.open(CargoAdicionalForm, {
      width: '720px',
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
    cargoAdicional: ICargoAdicional,
    enterAnimationDuration: string = '800ms',
    exitAnimationDuration: string = '500ms',
  ): void {
    const dialogRef = this.dialog.open(CargoAdicionalForm, {
      width: '720px',
      data: { ...cargoAdicional, empresa_Id: this.empresaId },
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

  async eliminar(cargoAdicional: ICargoAdicional): Promise<void> {
    const respuesta = await this.notificacion.confirmacionSelectiva(
      'TIPO DE CARGO ADICIONAL',
      `¿Está seguro de eliminar el tipo de cargo adicional ${cargoAdicional.nombre}?`,
      'Eliminar',
      'Cancelar',
    );

    if (!respuesta || !cargoAdicional._id) {
      return;
    }

    this.#cargosAdicionalesService.remove(cargoAdicional._id).subscribe({
      next: () => {
        this.trigger.update((value) => value + 1);
      },
      error: () => {},
    });
  }
}
