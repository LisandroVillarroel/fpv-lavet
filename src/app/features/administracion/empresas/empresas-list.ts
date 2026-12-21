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
import { combineLatest, firstValueFrom, map, switchAll } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';

import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { Empresa } from '@features/administracion/empresas/empresasInterface';
import { EmpresasService } from '@features/administracion/empresas/empresas.service';
import EmpresasStepper from '@features/administracion/empresas/empresas-form/empresas-stepper';
import { EmpresasView } from '@features/administracion/empresas/empresas-view/empresas-view';
import { TituloComponente } from '@shared/ui/tituloComponente';

@Component({
  selector: 'app-empresas-list',
  standalone: true,
  templateUrl: './empresas-list.html',
  styleUrls: ['./empresas-list.scss'],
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
export default class EmpresasList implements AfterViewInit {
  readonly #empresasService = inject(EmpresasService);
  readonly #notificacion = inject(NotificacioAlertnService);
  readonly #usuario = inject(StorageService).get<loginInterface>('sesion-lavet')?.user;
  readonly vaciando = signal(false);
  readonly dialog = inject(MatDialog);
  readonly displayedColumns: string[] = [
    'index',
    'rutEmpresa',
    'razonSocial',
    'nombreFantasia',
    'tipoEmpresa',
    'opciones',
  ];
  readonly trigger = signal(0);
  readonly empresasSignal = toSignal(
    combineLatest([toObservable(this.trigger)]).pipe(
      map(() => this.#empresasService.obtenerEmpresas()),
      switchAll(),
    ),
    { initialValue: [] },
  );
  readonly dataSource = crearTablaPaginada<Empresa>(this.empresasSignal);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    const dataSource = this.dataSource;
    dataSource.paginator = this.paginator;
    dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    const dataSource = this.dataSource;
    dataSource.filter = filterValue.trim().toLowerCase();

    if (dataSource.paginator) {
      dataSource.paginator.firstPage();
    }
  }

  agregar(enterAnimationDuration: string, exitAnimationDuration: string): void {
    const dialogRef = this.dialog.open(EmpresasStepper, {
      maxWidth: '98vw',
      maxHeight: '98vh',
      height: '95%',
      width: '80%',
      position: { top: '2%' },
      enterAnimationDuration,
      exitAnimationDuration,
      panelClass: 'full-screen-modal',
      data: { modo: 'agregar' },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.trigger.update((value) => value + 1);
      }
    });
  }

  editar(empresa: Empresa, enterAnimationDuration: string, exitAnimationDuration: string): void {
    console.log('Editar empresa:', empresa); // Agrega este log para verificar el objeto empresa
    const dialogRef = this.dialog.open(EmpresasStepper, {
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
        empresa,
      },
      disableClose: false,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.trigger.update((value) => value + 1);
      }
    });
  }

  consultar(empresa: Empresa): void {
    this.dialog.open(EmpresasView, {
      width: '920px',
      maxWidth: '95vw',
      data: { empresa, empresaId: empresa._id },
      disableClose: false,
      autoFocus: false,
    });
  }

  puedeVaciar(empresa: Empresa): boolean {
    const propia = this.#usuario?.empresa?.empresaId;
    return this.#usuario?.tipoUsuario === 'Administración' &&
      this.#usuario.estadoUsuario === 'Activo' && !!propia && !!empresa._id &&
      propia.toLowerCase() !== empresa._id.toLowerCase();
  }

  async vaciarDatos(empresa: Empresa): Promise<void> {
    if (!empresa._id || !this.puedeVaciar(empresa) || this.vaciando()) return;
    this.vaciando.set(true);
    try {
      const rut = await this.#notificacion.confirmarVaciadoEmpresa(
        empresa.nombreFantasia || empresa.razonSocial,
        empresa.rutEmpresa,
      );
      if (!rut) return;
      const cantidad = await firstValueFrom(this.#empresasService.vaciarDatosEmpresa(empresa._id, rut));
      this.#notificacion.success('Empresa', `Registros eliminados: ${cantidad}. Se conservaron la empresa, el menú y los usuarios.`);
    } catch (error) {
      // El interceptor ya notifica los errores de la API enviados con HTTP 200.
      if (!(error instanceof HttpErrorResponse && (error.status === 200 || error.status === 0))) {
        this.#notificacion.error('Empresa', 'No se pudo confirmar el vaciado. Revisa los datos antes de reintentar.');
      }
    } finally {
      this.vaciando.set(false);
    }
  }

  async eliminar(empresa: Empresa): Promise<void> {
    const respuesta = await this.#notificacion.confirmacionSelectiva(
      'EMPRESA',
      `¿Está seguro de eliminar la empresa ${empresa.nombreFantasia}? Se eliminarán también todos los datos asociados.`,
      'Eliminar',
      'Cancelar',
    );

    if (!respuesta) {
      return;
    }

    this.#empresasService.eliminarEmpresa(empresa._id ?? '').subscribe({
      next: () => {
        this.trigger.update((value) => value + 1);
      },
      error: () => {},
    });
  }
}
