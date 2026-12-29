import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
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
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { Empresa } from '@features/administracion/empresas/empresasInterface';
import { EmpresasService } from '@features/administracion/empresas/empresas.service';
import { NotificacioAlertnService } from '@shared/servicios/notificacionAlert';
import { TituloComponente } from '@shared/ui/tituloComponente';
import {
  IAtencionPago,
  IConfiguracionPagoEmpresa,
  MedioPagoAtencion,
} from './pagos-atencion.interface';
import PagosAtencionCheckout from './pagos-atencion-checkout';
import { PagosAtencionService } from './pagos-atencion.service';

type EstadoCobro = 'Pendiente' | 'Parcial' | 'Pagado';
type EstadoCobroFiltro = 'Pendiente' | 'Pagado' | 'todos';
const MEDIOS_PAGO_BASE: MedioPagoAtencion[] = ['efectivo', 'debito', 'credito', 'transferencia'];

const normalizeText = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const normalizeMedioPago = (value: unknown): MedioPagoAtencion | null => {
  const normalized = normalizeText(String(value ?? ''));
  if (MEDIOS_PAGO_BASE.includes(normalized as MedioPagoAtencion)) {
    return normalized as MedioPagoAtencion;
  }
  return null;
};

const mapEmpresaConfig = (empresa: Empresa | null): IConfiguracionPagoEmpresa => {
  const ivaPorcentaje = Number(empresa?.DatosGlobales?.ivaPorcentaje);
  const medios = (empresa?.DatosGlobales?.MedioPago ?? [])
    .map((item) => normalizeMedioPago(item))
    .filter((item): item is MedioPagoAtencion => !!item);
  const bancos = (empresa?.DatosGlobales?.Bancos ?? []).map((item) => item.trim()).filter(Boolean);

  return {
    ivaPorcentaje: Number.isFinite(ivaPorcentaje) ? Math.min(100, Math.max(0, ivaPorcentaje)) : 19,
    mediosPago: medios.length ? Array.from(new Set(medios)) : MEDIOS_PAGO_BASE,
    bancos: Array.from(new Set(bancos)),
  };
};

@Component({
  selector: 'app-pagos-atencion-list',
  standalone: true,
  templateUrl: './pagos-atencion-list.html',
  styleUrls: ['./pagos-atencion-list.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatDialogModule,
    TituloComponente,
    DatePipe,
    CurrencyPipe,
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
export default class PagosAtencionList implements OnInit {
  private readonly storage = inject(StorageService);
  private readonly pagosService = inject(PagosAtencionService);
  private readonly empresasService = inject(EmpresasService);
  private readonly notificacion = inject(NotificacioAlertnService);
  private readonly dialog = inject(MatDialog);

  readonly session = this.storage.get<loginInterface>('sesion-lavet');
  readonly empresaId = this.session?.user?.empresa?.empresaId || '';
  readonly displayedColumns = [
    'index',
    'ficha',
    'fechaHora',
    'veterinario',
    'tipo',
    'totalPago',
    'estado',
    'opciones',
  ];
  readonly atenciones = signal<IAtencionPago[]>([]);
  readonly filtro = signal('');
  readonly estadoFiltro = signal<EstadoCobroFiltro>('Pendiente');
  readonly fechaDesde = signal<Date>(this.hoy());
  readonly fechaHasta = signal<Date>(this.hoy());
  readonly configuracionPago = signal<IConfiguracionPagoEmpresa>({
    ivaPorcentaje: 19,
    mediosPago: MEDIOS_PAGO_BASE,
    bancos: [],
  });

  ngOnInit(): void {
    this.cargarConfiguracionEmpresa();
    this.recargar();
  }

  get atencionesFiltradas(): IAtencionPago[] {
    const termino = this.filtro().trim().toLowerCase();
    return this.atenciones().filter((atencion) => {
      const estado = atencion.resumenCobro?.estadoCobro ?? 'Pendiente';
      const fechaAtencion = atencion.fechaAtencion ? new Date(atencion.fechaAtencion) : null;
      if (!this.cumpleFiltroEstado(estado) || !this.cumpleFiltroFecha(fechaAtencion)) {
        return false;
      }

      if (!termino) {
        return true;
      }

      const texto = [
        atencion.fichaNombre,
        atencion.tipoAtencion,
        this.nombreVeterinario(atencion),
        estado,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return texto.includes(termino);
    });
  }

  aplicarFiltro(event: Event): void {
    this.filtro.set((event.target as HTMLInputElement).value);
  }

  actualizarEstadoFiltro(estado: EstadoCobroFiltro): void {
    this.estadoFiltro.set(estado);
    this.recargar();
  }

  actualizarFechaDesde(value: Date | null): void {
    if (!value) return;
    this.fechaDesde.set(this.inicioDia(value));
    if (this.fechaDesde().getTime() > this.fechaHasta().getTime()) {
      this.fechaHasta.set(this.inicioDia(value));
    }
    this.recargar();
  }

  actualizarFechaHasta(value: Date | null): void {
    if (!value) return;
    this.fechaHasta.set(this.inicioDia(value));
    if (this.fechaHasta().getTime() < this.fechaDesde().getTime()) {
      this.fechaDesde.set(this.inicioDia(value));
    }
    this.recargar();
  }

  registrarPago(atencion: IAtencionPago): void {
    if (!atencion._id) {
      this.notificacion.error('Pago', 'No se encontró el identificador de la atención.');
      return;
    }

    if ((atencion.resumenCobro?.estadoCobro ?? 'Pendiente') === 'Pagado') {
      this.notificacion.warning('La atención ya está pagada.');
      return;
    }

    const dialogRef = this.dialog.open(PagosAtencionCheckout, {
      width: '1200px',
      maxWidth: '98vw',
      maxHeight: '94vh',
      data: { atencionId: atencion._id },
      panelClass: 'full-screen-modal',
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        this.recargar();
      }
    });
  }

  verPago(atencion: IAtencionPago): void {
    if (!atencion._id) {
      this.notificacion.error('Pago', 'No se encontró el identificador de la atención.');
      return;
    }

    this.dialog.open(PagosAtencionCheckout, {
      width: '1200px',
      maxWidth: '98vw',
      maxHeight: '94vh',
      data: { atencionId: atencion._id, soloLectura: true },
      panelClass: 'full-screen-modal',
    });
  }

  estadoTexto(estado?: EstadoCobro): string {
    return estado || 'Pendiente';
  }

  estadoFiltroTexto(estado: EstadoCobroFiltro): string {
    if (estado === 'Pendiente') return 'Pendiente';
    if (estado === 'Pagado') return 'Pagado';
    return 'Todos';
  }

  puedeRegistrarPago(atencion: IAtencionPago): boolean {
    return !!atencion._id && (atencion.resumenCobro?.estadoCobro ?? 'Pendiente') !== 'Pagado';
  }

  montoBase(atencion: IAtencionPago): number {
    return this.roundMoney(
      atencion.resumenCobro?.saldo ?? atencion.resumenCobro?.total ?? atencion.valorTotal ?? 0,
    );
  }

  montoDescuento(atencion: IAtencionPago): number {
    return this.roundMoney(atencion.resumenCobro?.descuentoTotal ?? 0);
  }

  montoIva(atencion: IAtencionPago): number {
    const totalPagar = this.montoTotalPagar(atencion);
    const ivaPorcentaje = this.configuracionPago().ivaPorcentaje;
    if (ivaPorcentaje <= 0) return 0;
    const neto = totalPagar / (1 + ivaPorcentaje / 100);
    return this.roundMoney(Math.max(0, totalPagar - neto));
  }

  montoTotalPagar(atencion: IAtencionPago): number {
    return this.roundMoney(this.montoBase(atencion));
  }

  montoTotalPago(atencion: IAtencionPago): number {
    return this.roundMoney(atencion.resumenCobro?.total ?? atencion.valorTotal ?? 0);
  }

  nombreVeterinario(atencion: IAtencionPago): string {
    const nombre = atencion.snapshotClinico?.profesional?.nombre?.trim();
    return nombre || '-';
  }

  montoNeto(atencion: IAtencionPago): number {
    const totalPagar = this.montoTotalPagar(atencion);
    const ivaPorcentaje = this.configuracionPago().ivaPorcentaje;
    if (ivaPorcentaje <= 0) return totalPagar;
    return this.roundMoney(totalPagar / (1 + ivaPorcentaje / 100));
  }

  private recargar(): void {
    if (!this.empresaId) {
      this.atenciones.set([]);
      return;
    }

    this.pagosService
      .listarAtencionesEmpresa(this.empresaId, {
        estadoCobro: this.estadoFiltro(),
        fechaDesde: this.formatearFechaApi(this.fechaDesde()),
        fechaHasta: this.formatearFechaApi(this.fechaHasta()),
      })
      .subscribe({
        next: (atenciones) => this.atenciones.set(atenciones),
        error: () => {
          this.notificacion.error('Pagos', 'No fue posible obtener atenciones.');
          this.atenciones.set([]);
        },
      });
  }

  private cargarConfiguracionEmpresa(): void {
    if (!this.empresaId) {
      this.configuracionPago.set({ ivaPorcentaje: 19, mediosPago: MEDIOS_PAGO_BASE, bancos: [] });
      return;
    }

    this.empresasService.obtenerEmpresaPorId(this.empresaId).subscribe({
      next: (empresa) => this.configuracionPago.set(mapEmpresaConfig(empresa)),
      error: () =>
        this.configuracionPago.set({ ivaPorcentaje: 19, mediosPago: MEDIOS_PAGO_BASE, bancos: [] }),
    });
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private hoy(): Date {
    return this.inicioDia(new Date());
  }

  private inicioDia(value: Date): Date {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  private formatearFechaApi(value: Date): string {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private cumpleFiltroEstado(estado: EstadoCobro): boolean {
    const filtro = this.estadoFiltro();
    if (filtro === 'todos') return true;
    return estado === filtro;
  }

  private cumpleFiltroFecha(fechaAtencion: Date | null): boolean {
    if (!fechaAtencion || Number.isNaN(fechaAtencion.getTime())) return false;
    const fecha = this.inicioDia(fechaAtencion).getTime();
    const desde = this.fechaDesde().getTime();
    const hasta = this.fechaHasta().getTime();
    return fecha >= desde && fecha <= hasta;
  }
}
