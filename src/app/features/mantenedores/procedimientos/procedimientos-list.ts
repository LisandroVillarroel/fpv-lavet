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

import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { TituloComponente } from '@shared/ui/tituloComponente';
import { IProcedimiento } from './procedimiento.interface';
import ProcedimientoForm from './procedimiento-form';
import { ProcedimientosService } from './procedimientos.service';

@Component({
  selector: 'app-procedimientos-list',
  standalone: true,
  templateUrl: './procedimientos-list.html',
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
export default class ProcedimientosList implements OnInit, AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #procedimientosService = inject(ProcedimientosService);
  readonly notificacion = inject(NotificacioAlertnService);
  readonly dialog = inject(MatDialog);

  readonly _storage = signal(this.#storage.get<loginInterface>('sesion-lavet'));
  readonly empresaId = this._storage()?.user?.empresa?.empresaId || '';
  readonly displayedColumns: string[] = [
    'index',
    'nombre',
    'descripcion',
    'precio',
    'estado',
    'opciones',
  ];
  readonly trigger = signal(0);
  readonly procedimientosSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#procedimientosService.getAll(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] as IProcedimiento[] },
  );
  readonly dataSource = computed(
    () => new MatTableDataSource<IProcedimiento>(this.procedimientosSignal()),
  );

  private readonly matPaginatorIntl = inject(MatPaginatorIntl);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.matPaginatorIntl.itemsPerPageLabel = 'Registros por Página';
  }

  ngAfterViewInit(): void {
    this.dataSource().paginator = this.paginator;
    this.dataSource().sort = this.sort;
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    const dataSource = this.dataSource();
    dataSource.filter = filterValue.trim().toLowerCase();
    if (dataSource.paginator) {
      dataSource.paginator.firstPage();
    }
  }

  agregar(enterAnimationDuration: string = '800ms', exitAnimationDuration: string = '500ms'): void {
    const dialogRef = this.dialog.open(ProcedimientoForm, {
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
    procedimiento: IProcedimiento,
    enterAnimationDuration: string = '800ms',
    exitAnimationDuration: string = '500ms',
  ): void {
    const dialogRef = this.dialog.open(ProcedimientoForm, {
      width: '720px',
      data: { ...procedimiento, empresa_Id: this.empresaId },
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

  async eliminar(procedimiento: IProcedimiento): Promise<void> {
    const respuesta = await this.notificacion.confirmacionSelectiva(
      'PROCEDIMIENTO',
      `¿Está seguro de eliminar el procedimiento ${procedimiento.nombre}?`,
      'Eliminar',
      'Cancelar',
    );

    if (!respuesta || !procedimiento._id) {
      return;
    }

    this.#procedimientosService.remove(procedimiento._id).subscribe({
      next: () => {
        this.trigger.update((value) => value + 1);
      },
      error: () => {},
    });
  }

  formatearPrecio(precio?: number): string {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(precio || 0);
  }
}
