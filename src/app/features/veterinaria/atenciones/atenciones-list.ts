import { AfterViewInit, Component, ViewChild, effect, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MatNativeDateModule,
  NativeDateAdapter,
} from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule, DatePipe, CurrencyPipe, SlicePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest, map, switchAll } from 'rxjs';

import { environment } from '@envs/environment';
import { Empresa } from '@features/administracion/empresas/empresasInterface';
import { EmpresasService } from '@features/administracion/empresas/empresas.service';
import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { IAtencion } from './atencion.interface';
import { AtencionesService } from './atenciones.service';
import { RecetaIndicacionesPdfService } from './receta-indicaciones-pdf.service';
import AtencionForm from './atencion-form';
import { AtencionView } from './atencion-view';
import { TituloComponente } from '@shared/ui/tituloComponente';
import { NotificacioAlertnService } from '@shared/servicios/notificacionAlert';

@Component({
  selector: 'app-atenciones-list',
  standalone: true,
  templateUrl: './atenciones-list.html',
  styleUrls: ['./atenciones-list.scss'],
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
    MatDatepickerModule,
    MatNativeDateModule,
    FormsModule,
    TituloComponente,
    DatePipe,
    CurrencyPipe,
    SlicePipe,
  ],
  providers: [
    {
      provide: DateAdapter,
      useClass: NativeDateAdapter,
    },
    {
      provide: MAT_DATE_FORMATS,
      useValue: {
        parse: {
          dateInput: 'dd/MM/yyyy',
        },
        display: {
          dateInput: 'dd/MM/yyyy',
          monthYearLabel: 'MMM yyyy',
          dateA11yLabel: 'LL',
          monthYearA11yLabel: 'MMMM yyyy',
        },
      },
    },
  ],
})
export default class AtencionesList implements AfterViewInit {
  readonly #storage = inject(StorageService);
  readonly #atencionesService = inject(AtencionesService);
  readonly #empresasService = inject(EmpresasService);
  readonly #pdfService = inject(RecetaIndicacionesPdfService);
  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);
  readonly #notificacion = inject(NotificacioAlertnService);
  readonly dialog = inject(MatDialog);

  readonly session = this.#storage.get<loginInterface>('sesion-lavet');
  readonly empresaId = this.session?.user?.empresa?.empresaId || '';
  readonly queryParams = toSignal(
    this.#route.queryParamMap.pipe(
      map((params) => ({
        ficha: params.get('ficha') ?? '',
        fichaId: params.get('fichaId') ?? '',
      })),
    ),
    {
      initialValue: {
        ficha: this.#route.snapshot.queryParamMap.get('ficha') ?? '',
        fichaId: this.#route.snapshot.queryParamMap.get('fichaId') ?? '',
      },
    },
  );
  readonly searchValue = signal(this.queryParams().ficha);
  readonly fichaIdFiltro = signal(this.queryParams().fichaId);
  readonly fichaNombreContexto = signal(this.queryParams().ficha);
  readonly fechaDesde = signal<Date>(this.hoy());
  readonly fechaHasta = signal<Date>(this.hoy());
  readonly empresa = signal<Empresa | null>(null);
  readonly displayedColumns: string[] = [
    'index',
    'ficha',
    'fechaAtencion',
    'tipoAtencion',
    'diagnostico',
    'valor',
    'opciones',
  ];

  readonly atencionesTrigger = signal(0);
  readonly atencionesSi = toSignal(
    combineLatest([toObservable(this.atencionesTrigger)]).pipe(
      map(() =>
        this.fichaIdFiltro()
          ? this.#atencionesService.obtenerPorFicha(this.fichaIdFiltro())
          : this.#atencionesService.obtenerPorEmpresa(this.empresaId),
      ),
      switchAll(),
    ),
    {
      initialValue: [] as IAtencion[],
    },
  );
  readonly dataSource = new MatTableDataSource<IAtencion>(this.atencionesSi());

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    this.dataSource.filterPredicate = (data, filter) => {
      const criteria = JSON.parse(filter || '{"search":"","fichaId":""}') as {
        search: string;
        fichaId: string;
        fechaDesde: number;
        fechaHasta: number;
      };

      const matchesFicha = !criteria.fichaId || data.ficha_Id === criteria.fichaId;
      if (!matchesFicha) {
        return false;
      }

      const fechaAtencion = data.fechaAtencion ? new Date(data.fechaAtencion) : null;
      if (!this.cumpleFiltroFecha(fechaAtencion, criteria.fechaDesde, criteria.fechaHasta)) {
        return false;
      }

      if (!criteria.search) {
        return true;
      }

      const searchable = [data.fichaNombre, data.tipoAtencion, data.diagnostico, data.motivo]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(criteria.search);
    };

    effect(() => {
      const params = this.queryParams();
      this.searchValue.set(params.ficha);
      this.fichaIdFiltro.set(params.fichaId);
      this.fichaNombreContexto.set(params.ficha);
    });

    effect(() => {
      this.dataSource.data = this.atencionesSi();
      this.actualizarFiltro();

      if (this.dataSource.paginator) {
        this.dataSource.paginator.firstPage();
      }
    });

    this.cargarEmpresa();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchValue.set(filterValue);
    this.actualizarFiltro();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  actualizarFechaDesde(value: Date | null): void {
    if (!value) return;
    this.fechaDesde.set(this.inicioDia(value));
    if (this.fechaDesde().getTime() > this.fechaHasta().getTime()) {
      this.fechaHasta.set(this.inicioDia(value));
    }
    this.actualizarFiltro();
    this.dataSource.paginator?.firstPage();
  }

  actualizarFechaHasta(value: Date | null): void {
    if (!value) return;
    this.fechaHasta.set(this.inicioDia(value));
    if (this.fechaHasta().getTime() < this.fechaDesde().getTime()) {
      this.fechaDesde.set(this.inicioDia(value));
    }
    this.actualizarFiltro();
    this.dataSource.paginator?.firstPage();
  }

  limpiarFiltroFicha(): void {
    this.fichaIdFiltro.set('');
    this.searchValue.set('');
    this.actualizarFiltro();
    this.#router.navigate(['/', 'veterinaria', 'atenciones']);
  }

  agregar(): void {
    const dialogRef = this.dialog.open(AtencionForm, {
      maxWidth: '98vw',
      maxHeight: '98vh',
      height: '95%',
      width: '80%',
      position: { top: '2%' },
      panelClass: 'full-screen-modal',
      data: {
        modo: 'agregar',
        empresaId: this.empresaId,
        usuarioLogueado: this.session?.user,
        ...(this.fichaIdFiltro()
          ? {
              atencion: {
                ficha_Id: this.fichaIdFiltro(),
              },
              fichaNombre: this.fichaNombreContexto(),
            }
          : {}),
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.recargarTabla();
      }
    });
  }

  editar(atencion: IAtencion): void {
    if (!this.puedeEditar(atencion)) {
      this.#notificacion.warning('No se puede modificar porque la atención ya está pagada.');
      return;
    }

    const atencionId = atencion._id?.trim();
    if (!atencionId) {
      this.#notificacion.error('Atención', 'No se encontró el identificador de la atención.');
      return;
    }

    this.#atencionesService.obtenerPorId(atencionId).subscribe({
      next: (atencionCompleta) => {
        if (!atencionCompleta) {
          this.#notificacion.error('Atención', 'No se pudo cargar la atención para editar.');
          return;
        }

        this.abrirDialogoEdicion(atencionCompleta);
      },
      error: (error: unknown) => {
        const mensaje = error instanceof Error
          ? error.message
          : 'No se pudo cargar la atención para editar.';
        this.#notificacion.error('Atención', mensaje);
      },
    });
  }

  private abrirDialogoEdicion(atencion: IAtencion): void {
    const dialogRef = this.dialog.open(AtencionForm, {
      maxWidth: '98vw',
      maxHeight: '98vh',
      height: '95%',
      width: '80%',
      position: { top: '2%' },
      panelClass: 'full-screen-modal',
      data: {
        modo: 'editar',
        atencion,
        empresaId: this.empresaId,
        usuarioLogueado: this.session?.user,
        fichaNombre: atencion.fichaNombre,
        tutorNombre: atencion.fichaTutorNombre,
        especieNombre: atencion.fichaEspecieNombre,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.recargarTabla();
      }
    });
  }

  verDetalle(atencion: IAtencion): void {
    const atencionId = atencion._id?.trim();
    if (!atencionId) {
      this.#notificacion.error('Atención', 'No se encontró el identificador de la atención.');
      return;
    }

    this.#atencionesService.obtenerPorId(atencionId).subscribe({
      next: (atencionCompleta) => {
        if (!atencionCompleta) {
          this.#notificacion.error('Atención', 'No se pudo cargar el detalle de la atención.');
          return;
        }

        this.dialog.open(AtencionView, {
          width: '1280px',
          maxWidth: '98vw',
          maxHeight: '94vh',
          data: { atencion: atencionCompleta },
          disableClose: false,
          autoFocus: false,
        });
      },
      error: (error: unknown) => {
        const mensaje = error instanceof Error
          ? error.message
          : 'No se pudo cargar el detalle de la atención.';
        this.#notificacion.error('Atención', mensaje);
      },
    });
  }

  eliminar(atencion: IAtencion): void {
    if (!this.puedeEliminar(atencion)) {
      this.#notificacion.warning('No se puede eliminar porque la atención ya está pagada.');
      return;
    }

    if (confirm('¿Está seguro de eliminar esta atención?')) {
      this.#atencionesService.eliminar(atencion._id ?? '').subscribe({
        next: () => this.recargarTabla(),
        error: () => {},
      });
    }
  }

  emitirDocumento(atencion: IAtencion): void {
    const atencionId = atencion._id?.trim();
    if (!atencionId) {
      this.#notificacion.error('Atención', 'No se encontró el identificador de la atención.');
      return;
    }

    this.#atencionesService.obtenerPorId(atencionId).subscribe({
      next: (atencionCompleta) => {
        if (!atencionCompleta) {
          this.#notificacion.error('PDF', 'No se pudo cargar la atención para emitir el documento.');
          return;
        }

        const pdfBlob = this.#pdfService.generar(atencionCompleta, this.empresa());
        this.blobToBase64(pdfBlob)
          .then((contenidoBase64) => {
            const timestamp = new Date().toISOString().slice(0, 10);
            const nombreArchivo = `receta-indicaciones-${atencionId}-${timestamp}.pdf`;
            this.#atencionesService
              .emitirDocumento(atencionId, { contenidoBase64, nombreArchivo })
              .subscribe({
                next: (documento) => {
                  this.#notificacion.success('PDF', 'Documento emitido correctamente.');
                  this.abrirDocumentoUrl(documento.urlArchivo);
                  this.recargarTabla();
                },
                error: (error: unknown) => {
                  const mensaje = error instanceof Error
                    ? error.message
                    : 'No se pudo emitir el documento.';
                  this.#notificacion.error('PDF', mensaje);
                },
              });
          })
          .catch(() => this.#notificacion.error('PDF', 'No se pudo generar el PDF.'));
      },
      error: () =>
        this.#notificacion.error('PDF', 'No se pudo cargar la atención para emitir el documento.'),
    });
  }

  verUltimoDocumento(atencion: IAtencion): void {
    const atencionId = atencion._id?.trim();
    if (!atencionId) {
      this.#notificacion.error('PDF', 'No se encontró el identificador de la atención.');
      return;
    }

    this.#atencionesService.listarDocumentos(atencionId).subscribe({
      next: (documentos) => {
        const ultimo = [...documentos].sort((a, b) => b.version - a.version)[0];
        if (!ultimo?.urlArchivo) {
          this.#notificacion.warning('La atención aún no tiene PDF emitido.');
          return;
        }
        this.abrirDocumentoUrl(ultimo.urlArchivo);
      },
      error: () => this.#notificacion.error('PDF', 'No fue posible consultar los documentos.'),
    });
  }

  enviarUltimoDocumentoPorCorreo(atencion: IAtencion): void {
    const atencionId = atencion._id?.trim();
    if (!atencionId) {
      this.#notificacion.error('Correo', 'No se encontró el identificador de la atención.');
      return;
    }

    this.#atencionesService.listarDocumentos(atencionId).subscribe({
      next: (documentos) => {
        const ultimo = [...documentos].sort((a, b) => b.version - a.version)[0];
        if (!ultimo?.urlArchivo) {
          this.#notificacion.warning('Primero debes emitir el PDF para enviarlo por correo.');
          return;
        }
        const asunto = encodeURIComponent(`Receta e indicaciones atención ${atencionId}`);
        const cuerpo = encodeURIComponent(
          `Hola,\n\nCompartimos el PDF de receta e indicaciones:\n${ultimo.urlArchivo}\n\nSaludos.`,
        );
        window.open(`mailto:?subject=${asunto}&body=${cuerpo}`, '_self');
      },
      error: () => this.#notificacion.error('Correo', 'No fue posible preparar el envío por correo.'),
    });
  }

  private recargarTabla(): void {
    this.atencionesTrigger.update((value) => value + 1);
  }

  private cargarEmpresa(): void {
    if (!this.empresaId) {
      this.empresa.set(null);
      return;
    }

    this.#empresasService.obtenerEmpresaPorId(this.empresaId).subscribe({
      next: (empresa) => this.empresa.set(empresa),
      error: () => this.empresa.set(null),
    });
  }

  puedeEliminar(atencion: IAtencion): boolean {
    return (atencion.resumenCobro?.estadoCobro ?? 'Pendiente') !== 'Pagado';
  }

  puedeEditar(atencion: IAtencion): boolean {
    return (atencion.resumenCobro?.estadoCobro ?? 'Pendiente') !== 'Pagado';
  }

  private actualizarFiltro(): void {
    this.dataSource.filter = JSON.stringify({
      search: this.searchValue().trim().toLowerCase(),
      fichaId: this.fichaIdFiltro(),
      fechaDesde: this.fechaDesde().getTime(),
      fechaHasta: this.fechaHasta().getTime(),
    });
  }

  private hoy(): Date {
    return this.inicioDia(new Date());
  }

  private inicioDia(value: Date): Date {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  private cumpleFiltroFecha(
    fechaAtencion: Date | null,
    desdeTime: number,
    hastaTime: number,
  ): boolean {
    if (!fechaAtencion || Number.isNaN(fechaAtencion.getTime())) return false;
    const fecha = this.inicioDia(fechaAtencion).getTime();
    return fecha >= desdeTime && fecha <= hastaTime;
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? '').split(',').pop() ?? '');
      reader.onerror = () => reject(new Error('No fue posible convertir el documento.'));
      reader.readAsDataURL(blob);
    });
  }

  private abrirDocumentoUrl(urlArchivo: string): void {
    const cleaned = urlArchivo.trim();
    if (!cleaned) {
      this.#notificacion.warning('No se encontró la URL del documento.');
      return;
    }

    const apiOrigin = environment.apiBaseUrl.replace(/\/api$/, '');
    const finalUrl = cleaned.startsWith('http') ? cleaned : `${apiOrigin}${cleaned}`;
    window.open(finalUrl, '_blank', 'noopener,noreferrer');
  }
}
