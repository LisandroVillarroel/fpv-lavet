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
import { IPropietario } from '@features/veterinaria/propietarios/propietariosInterface';
import { PropietariosService } from '@features/veterinaria/propietarios/propietarios.service';
import PropietariosStepper from '@features/veterinaria/propietarios/propietarios-form/propietarios-stepper';
import { PropietariosView } from '@features/veterinaria/propietarios/propietarios-view/propietarios-view';
import { TituloComponente } from '@shared/ui/tituloComponente';

@Component({
  selector: 'app-propietarios-list',
  standalone: true,
  templateUrl: './propietarios-list.html',
  styleUrls: ['./propietarios-list.scss'],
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
export default class PropietariosList implements OnInit, AfterViewInit {
  private readonly storage = inject(StorageService);
  private readonly propietariosService = inject(PropietariosService);
  readonly dialog = inject(MatDialog);

  readonly session = signal(this.storage.get<loginInterface>('sesion-lavet'));
  readonly empresaId = this.session()?.user?.empresa?.empresaId || '';
  readonly displayedColumns: string[] = [
    'index',
    'usuario',
    'rutUsuario',
    'nombres',
    'apellidoPaterno',
    'opciones',
  ];
  readonly trigger = signal(0);
  readonly propietariosSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.propietariosService.obtenerPropietarios(this.empresaId)),
      switchAll(),
    ),
    { initialValue: [] },
  );
  readonly dataSource = computed(
    () => new MatTableDataSource<IPropietario>(this.propietariosSignal()),
  );

  private readonly matPaginatorIntl = inject(MatPaginatorIntl);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.matPaginatorIntl.itemsPerPageLabel = 'Registros por Página';
  }

  ngAfterViewInit(): void {
    const dataSource = this.dataSource();
    dataSource.paginator = this.paginator;
    dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    const dataSource = this.dataSource();
    dataSource.filter = filterValue.trim().toLowerCase();

    if (dataSource.paginator) {
      dataSource.paginator.firstPage();
    }
  }

  agregar(enterAnimationDuration: string, exitAnimationDuration: string): void {
    const dialogRef = this.dialog.open(PropietariosStepper, {
      maxWidth: '98vw',
      maxHeight: '98vh',
      height: '95%',
      width: '80%',
      position: { top: '2%' },
      enterAnimationDuration,
      exitAnimationDuration,
      panelClass: 'full-screen-modal',
      data: {
        modo: 'agregar',
        empresaId: this.empresaId,
        usuarioLogueado: this.session()?.user,
        empresa: this.session()?.user?.empresa,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.trigger.update((value) => value + 1);
      }
    });
  }

  editar(
    propietario: IPropietario,
    enterAnimationDuration: string,
    exitAnimationDuration: string,
  ): void {
    const dialogRef = this.dialog.open(PropietariosStepper, {
      maxWidth: '98vw',
      maxHeight: '98vh',
      height: '95%',
      width: '80%',
      position: { top: '2%' },
      enterAnimationDuration,
      exitAnimationDuration,
      panelClass: 'full-screen-modal',
      data: {
        modo: 'editar',
        propietario,
        empresaId: this.empresaId,
        usuarioLogueado: this.session()?.user,
        empresa: this.session()?.user?.empresa,
      },
      disableClose: true,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.trigger.update((value) => value + 1);
      }
    });
  }

  consultar(propietario: IPropietario): void {
    this.dialog.open(PropietariosView, {
      width: '920px',
      maxWidth: '95vw',
      data: { propietario, propietarioId: propietario._id },
      disableClose: false,
      autoFocus: false,
    });
  }

  eliminar(propietario: IPropietario): void {
    if (confirm('¿Está seguro de eliminar este propietario?')) {
      this.propietariosService.eliminarPropietario(propietario._id ?? '').subscribe({
        next: () => {
          this.trigger.update((value) => value + 1);
        },
        error: () => {},
      });
    }
  }
}
