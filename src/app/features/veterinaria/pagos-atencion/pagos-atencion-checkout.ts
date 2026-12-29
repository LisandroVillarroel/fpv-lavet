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
import {
  IAtencionPago,
  IConfiguracionPagoEmpresa,
  IPagoAtencionPayload,
  MedioPagoAtencion,
} from './pagos-atencion.interface';
import { PagosAtencionService } from './pagos-atencion.service';

const MEDIOS_PAGO_BASE: MedioPagoAtencion[] = ['efectivo', 'debito', 'credito', 'transferencia'];
type DetallePagoItem = {
  categoria: string;
  nombre: string;
  cantidad: number;
  unitario: number;
  subtotal: number;
};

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
    <app-TituloComponentePopup
      [titulo]="esSoloLectura() ? 'Ver pago de atención' : 'Checkout pago de atención'"
    />

    <section class="checkout-shell">
      <header class="checkout-header-min">
        <button type="button" [class.activo]="paso() === 'detalle'" (click)="irDetalle()">
          1. Detalle
        </button>
        @if (esSoloLectura()) {
          <button type="button" [class.activo]="paso() === 'pago'" (click)="irPago()">
            2. Pago registrado
          </button>
        } @else {
          <button type="button" [class.activo]="paso() === 'pago'" (click)="irPago()">
            2. Registrar pago
          </button>
        }
      </header>

      <div class="slider-viewport">
        <div class="slider-track" [class.paso-pago]="paso() === 'pago'">
          <article class="slider-page slider-page-detalle">
            <h3 class="bloque-titulo">Detalle de atención</h3>
            @if (atencion()) {
              <div class="detalle-resumen">
                <p class="detalle-resumen-inline">
                  <strong>Ficha:</strong> {{ atencion()?.fichaNombre || atencion()?.ficha_Id }}
                  <span class="sep">•</span>
                  <strong>Fecha:</strong>
                  {{ atencion()?.fechaAtencion | date: 'dd/MM/yyyy hh:mm:ss' }}
                  <span class="sep">•</span>
                  <strong>Tipo:</strong> {{ atencion()?.tipoAtencion }}
                  <span class="sep">•</span>
                  <strong>Forma de pago:</strong> {{ formaPagoTexto() }}
                  @if (esSoloLectura() && ultimoPago()) {
                    <span class="sep">•</span>
                    <strong>Fecha pago:</strong>
                    {{ ultimoPago()?.fechaPago | date: 'dd/MM/yyyy HH:mm' }}
                    <span class="sep">•</span>
                    <strong>Registrado por:</strong> {{ usuarioPagoTexto() }}
                  }
                </p>
              </div>
            }

            <section class="detalle-items-box">
              <h4 class="detalle-items-titulo">Ítems a pagar</h4>
              <div class="detalle-pago-listado">
                @if (detalleItems().length) {
                  <div class="detalle-pago-head">
                    <span>Detalle</span>
                    <span>Cant.</span>
                    <span>Unit.</span>
                    <span>Total</span>
                  </div>
                  <div class="detalle-pago-body">
                    @for (item of detalleItems(); track $index) {
                      <div class="detalle-pago-row">
                        <span>{{ item.categoria }} · {{ item.nombre }}</span>
                        <span>{{ item.cantidad }}</span>
                        <span>{{ item.unitario | currency: 'CLP' : 'symbol' : '1.0-0' }}</span>
                        <span>{{ item.subtotal | currency: 'CLP' : 'symbol' : '1.0-0' }}</span>
                      </div>
                    }
                  </div>
                } @else {
                  <p class="sin-items">
                    No hay ítems detallados; se cobrará el total calculado de la atención.
                  </p>
                }
              </div>
            </section>

            <div class="totales">
              <div>
                <span>Subtotal</span
                ><strong>{{ base() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong>
              </div>
              <div>
                <span>Descuento global</span
                ><strong>{{ descuentoMonto() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong>
              </div>
              <div>
                <span>Monto neto</span
                ><strong>{{ neto() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong>
              </div>
              <div>
                <span>IVA ({{ ivaPorcentaje() }}%)</span
                ><strong>{{ ivaMonto() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong>
              </div>
              <div class="total-final">
                <span>Monto total</span
                ><strong>{{ totalPagar() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong>
              </div>
            </div>

            <div class="acciones acciones-detalle">
              <button mat-stroked-button type="button" (click)="volver()">Cerrar</button>
              @if (esSoloLectura()) {
                <button mat-flat-button color="primary" type="button" (click)="irPago()">
                  Ver pago registrado
                </button>
              } @else {
                <button mat-flat-button color="primary" type="button" (click)="irPago()">
                  Continuar a pago
                </button>
              }
            </div>
          </article>

          @if (esSoloLectura()) {
            <article class="slider-page slider-page-pago">
              <h3 class="bloque-titulo">Pago registrado</h3>
              @if (ultimoPago()) {
                <div class="pago-registrado-grid pago-registrado-card">
                  <div>
                    <span>Fecha pago</span
                    ><strong>{{ ultimoPago()?.fechaPago | date: 'dd/MM/yyyy HH:mm' }}</strong>
                  </div>
                  <div>
                    <span>Forma de pago</span><strong>{{ formaPagoTexto() }}</strong>
                  </div>
                  <div>
                    <span>Registrado por</span><strong>{{ usuarioPagoTexto() }}</strong>
                  </div>
                  <div>
                    <span>Monto pagado</span
                    ><strong>{{
                      ultimoPago()?.totalPagado ?? 0 | currency: 'CLP' : 'symbol' : '1.0-0'
                    }}</strong>
                  </div>
                  <div>
                    <span>Tipo descuento</span
                    ><strong>{{ descuentoTipoTexto(ultimoPago()?.descuentoTipo) }}</strong>
                  </div>
                  <div>
                    <span>Valor descuento</span
                    ><strong>{{
                      ultimoPago()?.descuentoValor ?? 0 | currency: 'CLP' : 'symbol' : '1.0-0'
                    }}</strong>
                  </div>
                  <div>
                    <span>Descuento aplicado</span
                    ><strong>{{
                      ultimoPago()?.descuentoMonto ?? 0 | currency: 'CLP' : 'symbol' : '1.0-0'
                    }}</strong>
                  </div>
                  <div>
                    <span>N° documento pago</span
                    ><strong>{{ textoPago(ultimoPago()?.numeroDocumento) }}</strong>
                  </div>
                  <div>
                    <span>Autoriza descuento</span
                    ><strong>{{
                      textoPago(ultimoPago()?.datosTransaccionales?.autorizacion)
                    }}</strong>
                  </div>
                  <div>
                    <span>Banco</span
                    ><strong>{{ textoPago(ultimoPago()?.datosTransaccionales?.banco) }}</strong>
                  </div>
                  <div>
                    <span>N° comprobante</span
                    ><strong>{{
                      textoPago(ultimoPago()?.datosTransaccionales?.comprobante)
                    }}</strong>
                  </div>
                </div>
              } @else {
                <p class="sin-items">No hay información de pago registrada.</p>
              }
              <div class="acciones">
                <button mat-stroked-button type="button" (click)="irDetalle()">
                  Volver al detalle
                </button>
                <button mat-flat-button color="primary" type="button" (click)="volver()">
                  Cerrar
                </button>
              </div>
            </article>
          } @else {
            <article class="slider-page slider-page-pago">
              <div class="pago-header">
                <h3 class="bloque-titulo">Registrar pago</h3>
                <div class="total-destacado">
                  <span>Monto total</span>
                  <strong>{{ totalPagar() | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong>
                </div>
              </div>

              <div class="form-grid">
                <mat-form-field>
                  <mat-label>Medio de pago</mat-label>
                  <mat-select
                    [ngModel]="form().medioPago"
                    (ngModelChange)="updateMedioPago($event)"
                  >
                    @for (medio of mediosPagoDisponibles(); track medio) {
                      <mat-option [value]="medio">{{ medioLabel(medio) }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>

                <mat-form-field>
                  <mat-label>Tipo descuento</mat-label>
                  <mat-select
                    [ngModel]="form().descuentoTipo"
                    (ngModelChange)="updateDescuentoTipo($event)"
                  >
                    <mat-option value="ninguno">Ninguno</mat-option>
                    <mat-option value="porcentaje">Porcentaje</mat-option>
                    <mat-option value="monto">Monto</mat-option>
                  </mat-select>
                </mat-form-field>

                @if (form().descuentoTipo !== 'ninguno') {
                  <mat-form-field>
                    <mat-label>Valor descuento</mat-label>
                    <input
                      matInput
                      type="number"
                      min="0"
                      [ngModel]="form().descuentoValor"
                      (ngModelChange)="updateFormField('descuentoValor', $event)"
                    />
                  </mat-form-field>
                }

                @if (!esEfectivo()) {
                  <mat-form-field>
                    <mat-label>N° documento pago</mat-label>
                    <input
                      matInput
                      [ngModel]="form().numeroDocumento"
                      (ngModelChange)="updateFormField('numeroDocumento', $event)"
                    />
                    <mat-hint>Voucher/operación bancaria (obligatorio).</mat-hint>
                  </mat-form-field>
                }

                @if (form().descuentoTipo !== 'ninguno') {
                  <mat-form-field>
                    <mat-label>Autoriza descuento</mat-label>
                    <input
                      matInput
                      [ngModel]="form().datosTransaccionales?.autorizacion ?? ''"
                      (ngModelChange)="updateDatoTransaccional('autorizacion', $event)"
                    />
                  </mat-form-field>
                }

                @if (!esEfectivo()) {
                  <mat-form-field>
                    <mat-label>Banco</mat-label>
                    <mat-select
                      [ngModel]="form().datosTransaccionales?.banco ?? ''"
                      (ngModelChange)="updateDatoTransaccional('banco', $event)"
                    >
                      @if (!bancosDisponibles().length) {
                        <mat-option value="" disabled>Sin bancos configurados</mat-option>
                      }
                      @for (item of bancosDisponibles(); track item) {
                        <mat-option [value]="item">{{ item }}</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                }

                <mat-form-field>
                  <mat-label>N° Comprobante</mat-label>
                  <input
                    matInput
                    [ngModel]="form().datosTransaccionales?.comprobante ?? ''"
                    (ngModelChange)="updateDatoTransaccional('comprobante', $event)"
                  />
                  <mat-hint>Folio interno/boleta para control de caja (opcional).</mat-hint>
                </mat-form-field>
              </div>

              <div class="acciones">
                <button mat-stroked-button type="button" (click)="irDetalle()">
                  Volver al detalle
                </button>
                <button
                  mat-flat-button
                  color="primary"
                  type="button"
                  (click)="guardar()"
                  [disabled]="guardando() || !atencion()"
                >
                  Guardar pago
                </button>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .checkout-shell {
        border: 1px solid var(--mat-sys-outline-variant);
        border-radius: 14px;
        background: var(--mat-sys-surface);
        overflow: hidden;
      }

      .checkout-header-min {
        display: flex;
        gap: 0.4rem;
        padding: 0.55rem 0.7rem;
        border-bottom: 1px solid var(--mat-sys-outline-variant);
        background: var(--mat-sys-surface);
      }

      .checkout-header-min button {
        border: 0;
        padding: 0.28rem 0.55rem;
        border-radius: 999px;
        background: transparent;
        color: var(--mat-sys-on-surface-variant);
        font-size: 0.78rem;
        cursor: pointer;
      }

      .checkout-header-min button.activo {
        background: var(--mat-sys-secondary-container);
        color: var(--mat-sys-on-secondary-container);
        font-weight: 600;
      }

      .slider-viewport {
        width: 100%;
        overflow: hidden;
      }

      .slider-track {
        display: flex;
        width: 200%;
        transform: translateX(0);
        transition: transform 260ms ease;
      }

      .slider-track.paso-pago {
        transform: translateX(-50%);
      }

      .slider-page {
        width: 50%;
        padding: 0.75rem 0.85rem;
      }
      .slider-page-detalle {
        display: flex;
        flex-direction: column;
        max-height: min(78vh, 700px);
      }

      .bloque-titulo {
        margin: 0 0 0.3rem;
        font-size: 1.08rem;
      }
      .detalle-resumen {
        margin-bottom: 0.3rem;
      }
      .detalle-resumen-inline {
        margin: 0;
        font-size: 0.86rem;
        line-height: 1.15;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.3rem;
      }
      .detalle-resumen-inline .sep {
        color: var(--mat-sys-outline);
        margin: 0 0.08rem;
      }
      .detalle-pago-listado {
        display: flex;
        flex-direction: column;
        min-height: 0;
        flex: 1;
      }
      .detalle-items-box {
        margin: 0 0 0.35rem;
        border: 1px solid color-mix(in srgb, var(--mat-sys-outline-variant) 82%, transparent);
        border-radius: 10px;
        background: color-mix(
          in srgb,
          var(--mat-sys-surface) 90%,
          var(--mat-sys-secondary-container)
        );
      }
      .detalle-items-titulo {
        margin: 0;
        padding: 0.5rem 0.62rem;
        font-size: 1.05rem;
        font-weight: 600;
        background: color-mix(in srgb, var(--mat-sys-secondary-container) 55%, white);
        border-top-left-radius: 10px;
        border-top-right-radius: 10px;
      }
      .detalle-items-box .detalle-pago-listado {
        padding: 0.2rem 0.62rem 0.45rem;
      }
      .pago-registrado-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.25rem 0.45rem;
      }
      .pago-registrado-card {
        border: 1px solid color-mix(in srgb, var(--mat-sys-outline-variant) 82%, transparent);
        border-radius: 10px;
        background: color-mix(
          in srgb,
          var(--mat-sys-surface) 88%,
          var(--mat-sys-secondary-container)
        );
        padding: 0.55rem;
        margin-bottom: 0.45rem;
      }
      .pago-registrado-grid div {
        display: grid;
        gap: 0.02rem;
      }
      .pago-registrado-grid span {
        font-size: 0.7rem;
        color: var(--mat-sys-on-surface-variant);
      }
      .pago-registrado-grid strong {
        font-size: 0.78rem;
        line-height: 1.15;
      }
      .detalle-pago-head,
      .detalle-pago-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 64px 105px 110px;
        gap: 0.35rem;
        align-items: center;
      }
      .detalle-pago-head {
        padding: 0.24rem 0.5rem;
        border-bottom: 1px solid var(--mat-sys-outline-variant);
        font-size: 0.73rem;
        color: var(--mat-sys-on-surface);
        font-weight: 600;
        background: color-mix(in srgb, var(--mat-sys-secondary-container) 55%, white);
        position: sticky;
        top: 0;
        z-index: 1;
      }
      .detalle-pago-body {
        min-height: 130px;
        max-height: none;
        flex: 1;
        overflow: auto;
        border-bottom: 1px dashed
          color-mix(in srgb, var(--mat-sys-outline-variant) 72%, transparent);
      }
      .detalle-pago-row {
        padding: 0.26rem 0.5rem;
        font-size: 0.8rem;
        border-bottom: 1px dashed
          color-mix(in srgb, var(--mat-sys-outline-variant) 72%, transparent);
      }
      .detalle-pago-head span:not(:first-child),
      .detalle-pago-row span:not(:first-child) {
        text-align: right;
      }
      .sin-items {
        margin: 0;
        font-size: 0.78rem;
        color: var(--mat-sys-on-surface-variant);
      }
      .totales {
        margin-top: 0.12rem;
        display: grid;
        gap: 0.08rem;
        position: sticky;
        bottom: 0;
        background: var(--mat-sys-surface);
        padding-top: 0.24rem;
      }
      .totales span {
        font-size: 0.8rem;
        line-height: 1.1;
      }
      .totales strong {
        font-size: 0.86rem;
        line-height: 1.1;
      }
      .totales div {
        display: flex;
        justify-content: space-between;
      }
      .totales .total-final {
        margin-top: 0.2rem;
        padding-top: 0.18rem;
        border-top: 1px dashed var(--mat-sys-outline-variant);
        font-weight: 700;
      }
      .totales .total-final span,
      .totales .total-final strong {
        font-size: 0.92rem;
      }
      .pago-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 0.45rem;
      }
      .pago-header .bloque-titulo {
        margin: 0;
      }
      .total-destacado {
        display: grid;
        gap: 0.1rem;
        justify-items: end;
        min-width: 180px;
        padding: 0.38rem 0.55rem;
        border-radius: 10px;
        background: color-mix(in srgb, var(--mat-sys-primary-container) 55%, white);
      }
      .total-destacado span {
        font-size: 0.72rem;
        color: var(--mat-sys-on-surface-variant);
        line-height: 1;
      }
      .total-destacado strong {
        font-size: 1.05rem;
        line-height: 1.05;
        color: var(--mat-sys-primary);
      }
      .form-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.45rem;
        max-width: none;
      }
      .form-grid mat-form-field {
        width: 100%;
      }
      .acciones {
        margin-top: 0.2rem;
        display: flex;
        justify-content: flex-end;
        gap: 0.4rem;
      }
      .acciones-detalle {
        margin-top: 0.35rem;
      }
      .acciones-detalle button {
        min-height: 34px;
        padding: 0 0.8rem;
        font-size: 0.8rem;
        line-height: 1;
      }

      @media (max-width: 1200px) {
        .form-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 980px) {
        .slider-track,
        .slider-track.paso-pago {
          transform: none;
          width: 100%;
          display: block;
        }

        .slider-page {
          width: 100%;
          display: none;
        }

        .slider-page-detalle {
          max-height: none;
        }

        .slider-page:first-child {
          display: block;
        }

        .slider-track.paso-pago .slider-page:first-child {
          display: none;
        }

        .slider-track.paso-pago .slider-page:last-child {
          display: block;
        }

        .form-grid {
          grid-template-columns: 1fr;
        }
        .pago-registrado-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .detalle-resumen-inline {
          gap: 0.2rem;
          line-height: 1.2;
        }

        .detalle-resumen-inline .sep {
          display: none;
        }

        .detalle-pago-head,
        .detalle-pago-row {
          grid-template-columns: minmax(0, 1fr) 52px 90px 95px;
          gap: 0.2rem;
        }

        .detalle-pago-body {
          min-height: 140px;
        }

        .pago-header {
          align-items: stretch;
          flex-direction: column;
        }

        .total-destacado {
          justify-items: start;
          min-width: 0;
        }
      }
    `,
  ],
})
export default class PagosAtencionCheckout implements OnInit {
  private readonly storage = inject(StorageService);
  private readonly pagosService = inject(PagosAtencionService);
  private readonly empresasService = inject(EmpresasService);
  private readonly notificacion = inject(NotificacioAlertnService);
  private readonly dialogRef = inject(MatDialogRef<PagosAtencionCheckout, boolean>);
  private readonly data = inject<{ atencionId: string; soloLectura?: boolean }>(MAT_DIALOG_DATA);

  readonly session = this.storage.get<loginInterface>('sesion-lavet');
  readonly empresaId = this.session?.user?.empresa?.empresaId || '';
  readonly atencion = signal<IAtencionPago | null>(null);
  readonly guardando = signal(false);
  readonly paso = signal<'detalle' | 'pago'>('detalle');
  readonly esSoloLectura = signal(false);
  readonly configuracion = signal<IConfiguracionPagoEmpresa>({
    ivaPorcentaje: 19,
    mediosPago: MEDIOS_PAGO_BASE,
    bancos: [],
  });
  readonly numeroDocumentoPattern = /^[A-Za-z0-9_/-]{6,30}$/;

  readonly form = signal<IPagoAtencionPayload>({
    medioPago: 'efectivo',
    descuentoTipo: 'ninguno',
    descuentoValor: 0,
    numeroDocumento: '',
    datosTransaccionales: { autorizacion: '', referencia: '', banco: '', comprobante: '' },
  });

  readonly ivaPorcentaje = computed(() => this.configuracion().ivaPorcentaje);
  readonly mediosPagoDisponibles = computed(() =>
    this.configuracion().mediosPago.length ? this.configuracion().mediosPago : MEDIOS_PAGO_BASE,
  );
  readonly bancosDisponibles = computed(() => this.configuracion().bancos);
  readonly esEfectivo = computed(() => this.form().medioPago === 'efectivo');
  readonly ultimoPago = computed(() => {
    const pagos = this.atencion()?.pagos ?? [];
    return pagos.length ? pagos[pagos.length - 1] : undefined;
  });
  readonly detalleItems = computed<DetallePagoItem[]>(() =>
    this.construirDetalleItems(this.atencion()),
  );
  readonly base = computed(() => {
    const a = this.atencion();
    if (!a) return 0;
    const total = this.roundMoney(a.resumenCobro?.total ?? a.valorTotal ?? 0);
    if (this.esSoloLectura()) {
      return total;
    }

    const saldo = this.roundMoney(a.resumenCobro?.saldo ?? total);
    return saldo > 0 ? saldo : total;
  });

  ngOnInit(): void {
    const atencionId = this.data?.atencionId;
    this.esSoloLectura.set(!!this.data?.soloLectura);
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
    if (descuentoTipo === 'porcentaje')
      return this.roundMoney((this.base() * Math.min(100, valor)) / 100);
    if (descuentoTipo === 'monto') return this.roundMoney(Math.min(this.base(), valor));
    return 0;
  }

  totalPagar(): number {
    return this.roundMoney(Math.max(0, this.base() - this.descuentoMonto()));
  }
  neto(): number {
    return this.ivaPorcentaje() > 0
      ? this.roundMoney(this.totalPagar() / (1 + this.ivaPorcentaje() / 100))
      : this.totalPagar();
  }
  ivaMonto(): number {
    return this.roundMoney(Math.max(0, this.totalPagar() - this.neto()));
  }
  requiereDocumento(): boolean {
    return ['debito', 'credito', 'transferencia'].includes(this.form().medioPago);
  }
  irDetalle(): void {
    this.paso.set('detalle');
  }
  irPago(): void {
    this.paso.set('pago');
  }
  formaPagoTexto(): string {
    const medio = this.ultimoPago()?.medioPago;
    if (!medio) return '-';
    if (medio === 'debito') return 'Débito';
    if (medio === 'credito') return 'Crédito';
    if (medio === 'transferencia') return 'Transferencia';
    return 'Efectivo';
  }

  descuentoTipoTexto(tipo?: 'ninguno' | 'porcentaje' | 'monto'): string {
    if (tipo === 'porcentaje') return 'Porcentaje';
    if (tipo === 'monto') return 'Monto';
    return 'Ninguno';
  }

  textoPago(value?: string): string {
    return value?.trim() ? value.trim() : '-';
  }

  usuarioPagoTexto(): string {
    const usuarioPago = this.ultimoPago()?.usuarioCrea_id;
    if (!usuarioPago || typeof usuarioPago === 'string') {
      return '-';
    }

    const nombre = [
      usuarioPago.nombres?.trim(),
      usuarioPago.apellidoPaterno?.trim(),
      usuarioPago.apellidoMaterno?.trim(),
    ]
      .filter(Boolean)
      .join(' ')
      .trim();

    return nombre || '-';
  }

  medioLabel(medio: MedioPagoEmpresa): string {
    if (medio === 'debito') return 'Débito';
    if (medio === 'credito') return 'Crédito';
    if (medio === 'transferencia') return 'Transferencia';
    return 'Efectivo';
  }

  updateFormField<K extends keyof IPagoAtencionPayload>(
    field: K,
    value: IPagoAtencionPayload[K],
  ): void {
    this.form.update((prev) => ({ ...prev, [field]: value }));
  }

  updateMedioPago(medio: MedioPagoAtencion): void {
    this.form.update((prev) => {
      const datosTransaccionales = { ...(prev.datosTransaccionales ?? {}) };
      if (medio === 'efectivo') {
        const numeroDocumento = '';
        datosTransaccionales.autorizacion = '';
        datosTransaccionales.referencia = '';
        datosTransaccionales.banco = '';
        return {
          ...prev,
          medioPago: medio,
          numeroDocumento,
          datosTransaccionales,
        };
      }

      return {
        ...prev,
        medioPago: medio,
        datosTransaccionales,
      };
    });
  }

  updateDescuentoTipo(tipo: 'ninguno' | 'porcentaje' | 'monto'): void {
    this.form.update((prev) => {
      const datosTransaccionales = { ...(prev.datosTransaccionales ?? {}) };
      if (tipo === 'ninguno') {
        datosTransaccionales.autorizacion = '';
      }

      return {
        ...prev,
        descuentoTipo: tipo,
        descuentoValor: tipo === 'ninguno' ? 0 : prev.descuentoValor,
        datosTransaccionales,
      };
    });
  }

  updateDatoTransaccional(
    field: 'autorizacion' | 'referencia' | 'banco' | 'comprobante',
    value: string,
  ): void {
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
        const mensaje =
          error instanceof Error ? error.message : 'No fue posible registrar el pago.';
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
      error: () =>
        this.configuracion.set({ ivaPorcentaje: 19, mediosPago: MEDIOS_PAGO_BASE, bancos: [] }),
    });
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private toPositive(value: unknown): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return 0;
    return Math.max(0, parsed);
  }

  private construirDetalleItems(atencion: IAtencionPago | null): DetallePagoItem[] {
    if (!atencion) return [];

    const rows: DetallePagoItem[] = [];

    for (const item of atencion.insumos ?? []) {
      const cantidad = this.toPositive(item.cantidad) || 1;
      const unitario = this.toPositive(item.costoUnitario);
      const subtotal = this.roundMoney(cantidad * unitario);
      if (subtotal <= 0) continue;
      rows.push({
        categoria: 'Insumo',
        nombre: item.nombre?.trim() || 'Sin nombre',
        cantidad,
        unitario,
        subtotal,
      });
    }

    for (const item of atencion.examenes ?? []) {
      const cantidad = 1;
      const unitario = this.toPositive(item.precio);
      const subtotal = this.roundMoney(unitario);
      if (subtotal <= 0) continue;
      rows.push({
        categoria: 'Examen',
        nombre: item.nombre?.trim() || 'Sin nombre',
        cantidad,
        unitario,
        subtotal,
      });
    }

    for (const item of atencion.procedimientos ?? []) {
      const cantidad = this.toPositive(item.cantidad) || 1;
      const unitario = this.toPositive(item.precioUnitario);
      const subtotal = this.roundMoney(this.toPositive(item.subtotal) || cantidad * unitario);
      if (subtotal <= 0) continue;
      rows.push({
        categoria: 'Procedimiento',
        nombre: item.nombre?.trim() || 'Sin nombre',
        cantidad,
        unitario,
        subtotal,
      });
    }

    for (const item of atencion.recetas ?? []) {
      const cantidad = this.toPositive(item.cantidad) || 1;
      const unitario = this.toPositive(item.precioUnitario);
      const subtotal = this.roundMoney(this.toPositive(item.subtotal) || cantidad * unitario);
      if (subtotal <= 0) continue;
      rows.push({
        categoria: 'Medicamento',
        nombre: item.medicamento?.trim() || 'Sin nombre',
        cantidad,
        unitario,
        subtotal,
      });
    }

    for (const item of atencion.cobros ?? []) {
      const cantidad = this.toPositive(item.cantidad) || 1;
      const unitario = this.toPositive(item.precioUnitario);
      const bruto = this.toPositive(item.subtotal) || cantidad * unitario;
      const subtotal = this.roundMoney(Math.max(0, bruto - this.toPositive(item.descuento)));
      if (subtotal <= 0) continue;
      rows.push({
        categoria: 'Cobro',
        nombre: item.descripcion?.trim() || item.tipo?.trim() || 'Sin descripción',
        cantidad,
        unitario,
        subtotal,
      });
    }

    if (!rows.length) {
      const total = this.roundMoney(
        this.toPositive(
          atencion.resumenCobro?.saldo ?? atencion.resumenCobro?.total ?? atencion.valorTotal,
        ),
      );
      if (total > 0) {
        rows.push({
          categoria: 'Atención',
          nombre: atencion.tipoAtencion || 'Atención',
          cantidad: 1,
          unitario: total,
          subtotal: total,
        });
      }
    }

    return rows;
  }

  private cerrar(recargarListado: boolean): void {
    this.dialogRef.close(recargarListado);
  }
}
