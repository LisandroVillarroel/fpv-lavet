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
  templateUrl: './tipos-atencion-list.html',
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

  readonly _storage = signal(this.storage.get<loginInterface>('sesion-lavet'));
  readonly empresaId = this._storage()?.user?.empresa?.empresaId || '';
  readonly columnas = ['index', 'nombre', 'descripcion', 'tarifaBase', 'estado', 'acciones'];
  readonly trigger = signal(0);
  readonly tiposAtencionSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.service.getAll(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] as ITipoAtencion[] },
  );
  readonly dataSource = computed(
    () => new MatTableDataSource<ITipoAtencion>(this.tiposAtencionSignal()),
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

  aplicarFiltro(event: Event): void {
    this.dataSource().filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSource().paginator?.firstPage();
  }

  nuevo(): void {
    this.dialog
      .open(TipoAtencionForm, { width: '540px' })
      .afterClosed()
      .subscribe((ok) => ok && this.trigger.update((value) => value + 1));
  }

  editar(item: ITipoAtencion): void {
    this.dialog
      .open(TipoAtencionForm, { width: '540px', data: item })
      .afterClosed()
      .subscribe((ok) => ok && this.trigger.update((value) => value + 1));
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

      this.service.remove(item._id as string).subscribe(() => this.trigger.update((value) => value + 1));
    });
  }
}
