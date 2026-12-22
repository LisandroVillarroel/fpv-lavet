import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { EmpresasService } from '@features/administracion/empresas/empresas.service';
import { Empresa, MedioPagoEmpresa } from '@features/administracion/empresas/empresasInterface';
import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { NotificacioAlertnService } from '@shared/servicios/notificacionAlert';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { IAtencionPago, IConfiguracionPagoEmpresa, IPagoAtencionPayload, MedioPagoAtencion } from './pagos-atencion.interface';
import { PagosAtencionService } from './pagos-atencion.service';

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
  selector: 'app-pagos-atencion-checkout',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    TituloComponentePopup,
    DatePipe,
    CurrencyPipe,
  ],
  template: `
    <app-TituloComponentePopup [titulo]="'Checkout pago de atención'" />

    <section class="checkout-grid">
      <article class="checkout-card">
        <h3 class="bloque-titulo">Detalle de atención</h3>
        @if (atencion()) {
          <div class="detalle-resumen">
            <p><strong>Ficha:</strong> {{ atencion()?.fichaNombre || atencion()?.ficha_Id }}</p>
            <p><strong>Fecha:</strong> {{ atencion()?.fechaAtencion | date: 'dd/MM/yyyy' }}</p>
            <p><strong>Tipo:</strong> {{ atencion()?.tipoAtencion }}</p>
          </div>
        }

        <div class="totales">
          <div><span>Base</span><strong>{{ base() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong></div>
          <div><span>Descuento</span><strong>{{ descuentoMonto() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong></div>
          <div><span>Neto</span><strong>{{ neto() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong></div>
          <div><span>IVA ({{ ivaPorcentaje() }}%)</span><strong>{{ ivaMonto() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong></div>
          <div class="total-final"><span>Total a pagar</span><strong>{{ totalPagar() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong></div>
        </div>
      </article>

      <article class="checkout-card">
        <h3 class="bloque-titulo">Registrar pago</h3>
        <div class="form-grid">
          <mat-form-field>
            <mat-label>Medio de pago</mat-label>
            <mat-select [ngModel]="form().medioPago" (ngModelChange)="updateFormField('medioPago', $event)">
              @for (medio of mediosPagoDisponibles(); track medio) {
                <mat-option [value]="medio">{{ medioLabel(medio) }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field>
            <mat-label>Tipo descuento</mat-label>
            <mat-select [ngModel]="form().descuentoTipo" (ngModelChange)="updateFormField('descuentoTipo', $event)">
              <mat-option value="ninguno">Ninguno</mat-option>
              <mat-option value="porcentaje">Porcentaje</mat-option>
              <mat-option value="monto">Monto</mat-option>
            </mat-select>
          </mat-form-field>

          @if (form().descuentoTipo !== 'ninguno') {
            <mat-form-field>
              <mat-label>Valor descuento</mat-label>
              <input matInput type="number" min="0" [ngModel]="form().descuentoValor" (ngModelChange)="updateFormField('descuentoValor', $event)" />
            </mat-form-field>
          }

          <mat-form-field>
            <mat-label>N° de documento</mat-label>
            <input matInput [ngModel]="form().numeroDocumento" (ngModelChange)="updateFormField('numeroDocumento', $event)" />
          </mat-form-field>

          <mat-form-field>
            <mat-label>Autorización</mat-label>
            <input matInput [ngModel]="form().datosTransaccionales?.autorizacion ?? ''" (ngModelChange)="updateDatoTransaccional('autorizacion', $event)" />
          </mat-form-field>

          <mat-form-field>
            <mat-label>Referencia</mat-label>
            <input matInput [ngModel]="form().datosTransaccionales?.referencia ?? ''" (ngModelChange)="updateDatoTransaccional('referencia', $event)" />
          </mat-form-field>

          <mat-form-field>
            <mat-label>Banco</mat-label>
            <mat-select [ngModel]="form().datosTransaccionales?.banco ?? ''" (ngModelChange)="updateDatoTransaccional('banco', $event)">
              @if (!bancosDisponibles().length) {
                <mat-option value="" disabled>Sin bancos configurados</mat-option>
              }
              @for (item of bancosDisponibles(); track item) {
                <mat-option [value]="item">{{ item }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field>
            <mat-label>N° Comprobante</mat-label>
            <input matInput [ngModel]="form().datosTransaccionales?.comprobante ?? ''" (ngModelChange)="updateDatoTransaccional('comprobante', $event)" />
          </mat-form-field>
        </div>

        <div class="acciones">
          <button mat-stroked-button type="button" (click)="volver()">Volver</button>
          <button mat-flat-button color="primary" type="button" (click)="guardar()" [disabled]="guardando() || !atencion()">Guardar pago</button>
        </div>
      </article>
    </section>
  `,
  styles: [
    `
      .checkout-grid { display:grid; grid-template-columns: 1.2fr 1fr; gap:1rem; }
      .checkout-card { border:1px solid var(--mat-sys-outline-variant); border-radius:14px; padding:1rem; background:var(--mat-sys-surface); }
      .bloque-titulo { margin: 0 0 .45rem; font-size: 1.25rem; }
      .detalle-resumen { display:grid; gap:.15rem; margin-bottom:.45rem; }
      .detalle-resumen p { margin:0; font-size: .88rem; line-height: 1.2; }
      .totales { margin-top:.25rem; display:grid; gap:.2rem; }
      .totales span { font-size: .9rem; }
      .totales strong { font-size: 1rem; }
      .totales div { display:flex; justify-content:space-between; }
      .totales .total-final { margin-top:.4rem; padding-top:.4rem; border-top:1px dashed var(--mat-sys-outline-variant); font-weight:700; }
      .form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.8rem; }
      .acciones { margin-top: .5rem; display:flex; justify-content:flex-end; gap:.5rem; }
      @media (max-width: 980px) { .checkout-grid, .form-grid { grid-template-columns:1fr; } }
    `,
  ],
})
export default class PagosAtencionCheckout implements OnInit {
  private readonly storage = inject(StorageService);
  private readonly pagosService = inject(PagosAtencionService);
  private readonly empresasService = inject(EmpresasService);
  private readonly notificacion = inject(NotificacioAlertnService);
  private readonly dialogRef = inject(MatDialogRef<PagosAtencionCheckout, boolean>);
  private readonly data = inject<{ atencionId: string }>(MAT_DIALOG_DATA);

  readonly session = this.storage.get<loginInterface>('sesion-lavet');
  readonly empresaId = this.session?.user?.empresa?.empresaId || '';
  readonly atencion = signal<IAtencionPago | null>(null);
  readonly guardando = signal(false);
  readonly configuracion = signal<IConfiguracionPagoEmpresa>({ ivaPorcentaje: 19, mediosPago: MEDIOS_PAGO_BASE, bancos: [] });
  readonly numeroDocumentoPattern = /^[A-Za-z0-9_/-]{6,30}$/;

  readonly form = signal<IPagoAtencionPayload>({
    medioPago: 'efectivo',
    descuentoTipo: 'ninguno',
    descuentoValor: 0,
    numeroDocumento: '',
    datosTransaccionales: { autorizacion: '', referencia: '', banco: '', comprobante: '' },
  });

  readonly ivaPorcentaje = computed(() => this.configuracion().ivaPorcentaje);
  readonly mediosPagoDisponibles = computed(() => this.configuracion().mediosPago.length ? this.configuracion().mediosPago : MEDIOS_PAGO_BASE);
  readonly bancosDisponibles = computed(() => this.configuracion().bancos);
  readonly base = computed(() => {
    const a = this.atencion();
    return this.roundMoney(a?.resumenCobro?.saldo ?? a?.resumenCobro?.total ?? a?.valorTotal ?? 0);
  });

  ngOnInit(): void {
    const atencionId = this.data?.atencionId;
    if (!atencionId) {
      this.notificacion.error('Pago', 'No se encontró la atención.');
      this.cerrar(false);
      return;
    }

    this.cargarConfiguracionEmpresa();
    this.pagosService.obtenerAtencionPorId(atencionId).subscribe({
      next: (atencion) => {
        if (!atencion) {
          this.notificacion.error('Pago', 'Atención no encontrada.');
          this.cerrar(false);
          return;
        }
        this.atencion.set(atencion);
      },
      error: () => {
        this.notificacion.error('Pago', 'No se pudo cargar la atención.');
        this.cerrar(false);
      },
    });
  }

  descuentoMonto(): number {
    const descuentoTipo = this.form().descuentoTipo ?? 'ninguno';
    const valor = Number(this.form().descuentoValor ?? 0);
    if (!Number.isFinite(valor) || valor <= 0) return 0;
    if (descuentoTipo === 'porcentaje') return this.roundMoney((this.base() * Math.min(100, valor)) / 100);
    if (descuentoTipo === 'monto') return this.roundMoney(Math.min(this.base(), valor));
    return 0;
  }

  totalPagar(): number { return this.roundMoney(Math.max(0, this.base() - this.descuentoMonto())); }
  neto(): number { return this.ivaPorcentaje() > 0 ? this.roundMoney(this.totalPagar() / (1 + this.ivaPorcentaje() / 100)) : this.totalPagar(); }
  ivaMonto(): number { return this.roundMoney(Math.max(0, this.totalPagar() - this.neto())); }
  requiereDocumento(): boolean { return ['debito', 'credito', 'transferencia'].includes(this.form().medioPago); }

  medioLabel(medio: MedioPagoEmpresa): string {
    if (medio === 'debito') return 'Débito';
    if (medio === 'credito') return 'Crédito';
    if (medio === 'transferencia') return 'Transferencia';
    return 'Efectivo';
  }

  updateFormField<K extends keyof IPagoAtencionPayload>(field: K, value: IPagoAtencionPayload[K]): void {
    this.form.update((prev) => ({ ...prev, [field]: value }));
  }

  updateDatoTransaccional(field: 'autorizacion' | 'referencia' | 'banco' | 'comprobante', value: string): void {
    this.form.update((prev) => ({
      ...prev,
      datosTransaccionales: { ...(prev.datosTransaccionales ?? {}), [field]: value },
    }));
  }

  guardar(): void {
    const atencion = this.atencion();
    if (!atencion?._id) return;

    if (this.requiereDocumento()) {
      const numeroDocumento = (this.form().numeroDocumento ?? '').trim();
      if (!this.numeroDocumentoPattern.test(numeroDocumento)) {
        this.notificacion.error('Pago', 'N° documento inválido (6-30; letras, números, -, _, /).');
        return;
      }
    }

    const current = this.form();
    const descuentoValor = Number(current.descuentoValor ?? 0);
    if (!Number.isFinite(descuentoValor) || descuentoValor < 0) {
      this.notificacion.error('Pago', 'El descuento debe ser un número válido.');
      return;
    }

    const payload: IPagoAtencionPayload = {
      ...current,
      descuentoValor: current.descuentoTipo === 'ninguno' ? 0 : descuentoValor,
      numeroDocumento: current.numeroDocumento?.trim() || undefined,
      datosTransaccionales: {
        autorizacion: current.datosTransaccionales?.autorizacion?.trim() || undefined,
        referencia: current.datosTransaccionales?.referencia?.trim() || undefined,
        banco: current.datosTransaccionales?.banco?.trim() || undefined,
        comprobante: current.datosTransaccionales?.comprobante?.trim() || undefined,
      },
    };

    this.guardando.set(true);
    this.pagosService.registrarPago(atencion._id, payload).subscribe({
      next: () => {
        this.guardando.set(false);
        this.notificacion.success('Pago', 'Pago registrado correctamente.');
        this.cerrar(true);
      },
      error: (error: unknown) => {
        this.guardando.set(false);
        const mensaje = error instanceof Error ? error.message : 'No fue posible registrar el pago.';
        this.notificacion.error('Pago', mensaje);
      },
    });
  }

  volver(): void {
    this.cerrar(false);
  }

  private cargarConfiguracionEmpresa(): void {
    if (!this.empresaId) return;
    this.empresasService.obtenerEmpresaPorId(this.empresaId).subscribe({
      next: (empresa) => this.configuracion.set(mapEmpresaConfig(empresa)),
      error: () => this.configuracion.set({ ivaPorcentaje: 19, mediosPago: MEDIOS_PAGO_BASE, bancos: [] }),
    });
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private cerrar(recargarListado: boolean): void {
    this.dialogRef.close(recargarListado);
  }
}
