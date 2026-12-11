import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, Inject, computed, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';
import { IAtencion } from './atencion.interface';

@Component({
  selector: 'app-atencion-view',
  standalone: true,
  template: `
    <app-TituloComponentePopup [titulo]="'Detalle de Atención'" />

    <div mat-dialog-content class="atencion-view-dialog">
      <section class="atencion-view-summary">
        <div>
          <p class="summary-label">Ficha</p>
          <h2>{{ displayText(atencion()?.fichaNombre) }}</h2>
          <p>
            {{ displayText(atencion()?.fichaTutorNombre) }} ·
            {{ displayText(atencion()?.fichaEspecieNombre) }}
          </p>
        </div>
        <div class="summary-meta">
          <span>{{ atencion()?.fechaAtencion | date: 'dd/MM/yyyy' }}</span>
          <span>{{ displayText(atencion()?.tipoAtencion) }}</span>
          <span>Tarifa base: {{ atencion()?.tarifaBase ?? 0 | currency: 'CLP' : 'symbol-narrow' : '1.0-0' }}</span>
          <span>{{ atencion()?.valorTotal | currency: 'CLP' : 'symbol' : '1.0-0' }}</span>
        </div>
      </section>

      <div class="atencion-view-grid">
        <mat-card appearance="outlined">
          <mat-card-content>
            <h3>Datos clínicos</h3>
            <p><strong>Motivo:</strong> {{ displayText(atencion()?.motivo) }}</p>
            <p><strong>Diagnóstico:</strong> {{ displayText(atencion()?.diagnostico) }}</p>
            <p><strong>Tratamiento:</strong> {{ displayText(atencion()?.tratamiento) }}</p>
          </mat-card-content>
        </mat-card>

        <mat-card appearance="outlined">
          <mat-card-content>
            <h3>Resumen de cobro</h3>
            <p>
              <strong>Subtotal:</strong>
              {{ resumen().subtotal | currency: 'CLP' : 'symbol' : '1.0-0' }}
            </p>
            <p>
              <strong>Descuento:</strong>
              {{ resumen().descuentoTotal | currency: 'CLP' : 'symbol' : '1.0-0' }}
            </p>
            <p>
              <strong>Total:</strong> {{ resumen().total | currency: 'CLP' : 'symbol' : '1.0-0' }}
            </p>
            <p>
              <strong>Pagado:</strong>
              {{ resumen().pagado | currency: 'CLP' : 'symbol' : '1.0-0' }}
            </p>
            <p>
              <strong>Saldo:</strong> {{ resumen().saldo | currency: 'CLP' : 'symbol' : '1.0-0' }}
            </p>
            <p><strong>Estado:</strong> {{ displayText(resumen().estadoCobro) }}</p>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="atencion-sections">
        <mat-card appearance="outlined">
          <mat-card-content>
            <h3>Procedimientos</h3>
            @if (atencion()?.procedimientos?.length) {
              <div class="items-list">
                @for (item of atencion()?.procedimientos ?? []; track $index) {
                  <div class="item-row">
                    <span>{{ displayText(item.nombre) }}</span>
                    <span>
                      {{ displayText(item.cantidad) }} x
                      {{ item.precioUnitario | currency: 'CLP' : 'symbol' : '1.0-0' }}
                    </span>
                    <strong>{{ item.subtotal | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong>
                  </div>
                }
              </div>
            } @else {
              <p>No hay procedimientos registrados.</p>
            }
          </mat-card-content>
        </mat-card>

        <mat-card appearance="outlined">
          <mat-card-content>
            <h3>Recetas</h3>
            @if (atencion()?.recetas?.length) {
              <div class="items-list">
                @for (item of atencion()?.recetas ?? []; track $index) {
                  <div class="item-row item-row-column">
                    <strong>{{ displayText(item.medicamento) }}</strong>
                    <span>
                      {{ displayText(item.dosis) }} · {{ displayText(item.frecuencia) }} ·
                      {{ displayText(item.duracionDias) }} días
                    </span>
                    <span>Cantidad recetada: {{ displayText(item.cantidad) }}</span>
                    @if (item.cantidadEntregada != null) {
                      <span>Entrega: {{ item.cantidadEntregada }} ×
                        {{ item.precioUnitario | currency: 'CLP' : 'symbol' : '1.0-0' }}</span>
                      <strong>{{ item.subtotal | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong>
                    } @else {
                      <span>Sin entrega en la veterinaria</span>
                    }
                  </div>
                }
              </div>
            } @else {
              <p>No hay recetas registradas.</p>
            }
          </mat-card-content>
        </mat-card>

        <mat-card appearance="outlined">
          <mat-card-content>
            <h3>Cargos adicionales</h3>
            @if (atencion()?.cobros?.length) {
              <div class="items-list">
                @for (item of atencion()?.cobros ?? []; track $index) {
                  <div class="item-row item-row-column">
                    <strong>{{ displayText(item.tipo) }}</strong>
                    <span>{{ displayText(item.descripcion) }}</span>
                    <span>
                      {{ displayText(item.cantidad) }} x
                      {{ item.precioUnitario | currency: 'CLP' : 'symbol' : '1.0-0' }} · Desc.
                      {{ item.descuento | currency: 'CLP' : 'symbol' : '1.0-0' }}
                    </span>
                    <strong>{{ item.subtotal | currency: 'CLP' : 'symbol' : '1.0-0' }}</strong>
                  </div>
                }
              </div>
            } @else {
              <p>No hay cobros registrados.</p>
            }
          </mat-card-content>
        </mat-card>
      </div>
    </div>

    <mat-dialog-actions align="end" class="dialog-actions-fixed">
      <button mat-raised-button color="primary" mat-dialog-close>Cerrar</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .atencion-view-dialog {
        display: grid;
        gap: 1rem;
      }

      .atencion-view-summary {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        padding: 1rem;
        border-radius: 16px;
        background: color-mix(in srgb, var(--mat-sys-surface) 78%, white 22%);
      }

      .summary-label {
        margin: 0 0 0.25rem;
        font-size: 0.8rem;
        text-transform: uppercase;
        opacity: 0.7;
      }

      .atencion-view-summary h2 {
        margin: 0 0 0.25rem;
      }

      .summary-meta {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        text-align: right;
      }

      .atencion-view-grid,
      .atencion-sections {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
      }

      .atencion-sections {
        grid-template-columns: 1fr;
      }

      .items-list {
        display: grid;
        gap: 0.75rem;
      }

      .item-row {
        display: grid;
        grid-template-columns: 1.5fr 1fr auto;
        gap: 0.75rem;
        align-items: center;
        padding-bottom: 0.75rem;
        border-bottom: 1px solid var(--mat-sys-outline-variant);
      }

      .item-row-column {
        grid-template-columns: 1fr;
      }

      @media (max-width: 768px) {
        .atencion-view-summary,
        .atencion-view-grid {
          grid-template-columns: 1fr;
          display: grid;
        }

        .summary-meta {
          text-align: left;
        }

        .item-row {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
  imports: [
    MatDialogModule,
    MatCardModule,
    MatButtonModule,
    TituloComponentePopup,
    DatePipe,
    CurrencyPipe,
  ],
})
export class AtencionView {
  readonly atencion = signal<IAtencion | null>(null);
  readonly resumen = computed(() => this.atencion()?.resumenCobro ?? {});

  constructor(@Inject(MAT_DIALOG_DATA) public data: { atencion: IAtencion }) {
    this.atencion.set(this.data.atencion);
  }

  displayText(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') {
      return 'No informado';
    }

    return String(value);
  }
}
