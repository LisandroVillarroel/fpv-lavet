import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import {
  AtencionesService,
  IVacunaProxima,
} from '@features/veterinaria/atenciones/atenciones.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';

@Component({
  selector: 'app-vacunas-proximas-list',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    TituloComponentePopup,
  ],
  template: `<app-TituloComponentePopup [titulo]="'PRÓXIMAS VACUNAS'" />
    <section class="vacunas-page">
      <div class="toolbar">
        <mat-form-field appearance="outline"
          ><mat-label>Días de anticipación</mat-label
          ><input
            matInput
            type="number"
            min="0"
            max="365"
            [(ngModel)]="dias"
            title="Días de anticipación" /></mat-form-field
        ><button mat-flat-button color="primary" (click)="cargar()">
          <mat-icon>refresh</mat-icon> Actualizar
        </button>
      </div>
      <table mat-table [dataSource]="vacunas()">
        <ng-container matColumnDef="vacuna"
          ><th mat-header-cell *matHeaderCellDef>VACUNA</th>
          <td mat-cell *matCellDef="let item">{{ item.nombre || '-' }}</td></ng-container
        ><ng-container matColumnDef="mascota"
          ><th mat-header-cell *matHeaderCellDef>MASCOTA</th>
          <td mat-cell *matCellDef="let item">
            {{ item.fichaNombre || item.ficha_Id }}
          </td></ng-container
        ><ng-container matColumnDef="propietario"
          ><th mat-header-cell *matHeaderCellDef>PROPIETARIO</th>
          <td mat-cell *matCellDef="let item">{{ item.propietarioNombre || '-' }}</td></ng-container
        ><ng-container matColumnDef="fecha"
          ><th mat-header-cell *matHeaderCellDef>PRÓXIMA DOSIS</th>
          <td mat-cell *matCellDef="let item">
            {{ item.proximaFechaDosis | date: 'dd/MM/yyyy' }}
          </td></ng-container
        ><ng-container matColumnDef="estado"
          ><th mat-header-cell *matHeaderCellDef>AVISO</th>
          <td mat-cell *matCellDef="let item">
            {{ item.notificoPropietario ? 'Notificado' : 'Pendiente' }}
          </td></ng-container
        ><ng-container matColumnDef="accion"
          ><th mat-header-cell *matHeaderCellDef>ACCIÓN</th>
          <td mat-cell *matCellDef="let item">
            @if (
              !item.notificoPropietario &&
              item.atencion_Id !== undefined &&
              item.vacunaIndex !== undefined
            ) {
              <button
                mat-icon-button
                matTooltip="Marcar notificado"
                (click)="marcarNotificada(item)"
              >
                <mat-icon>done</mat-icon>
              </button>
            }
          </td></ng-container
        >
        <tr mat-header-row *matHeaderRowDef="columnas"></tr>
        <tr mat-row *matRowDef="let row; columns: columnas"></tr>
      </table>
      @if (!vacunas().length) {
        <p class="empty">No hay vacunas próximas en el período seleccionado.</p>
      }
    </section>`,
  styles: [
    `
      .vacunas-page {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1rem;
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 1rem;
      }
      table {
        width: 100%;
      }
      .empty {
        color: var(--mat-sys-on-surface-variant);
      }
      @media (max-width: 700px) {
        .toolbar {
          align-items: stretch;
          flex-direction: column;
        }
      }
    `,
  ],
})
export default class VacunasProximasList {
  private readonly storage = inject(StorageService);
  private readonly service = inject(AtencionesService);
  readonly empresaId =
    this.storage.get<loginInterface>('sesion-lavet')?.user?.empresa?.empresaId || '';
  readonly vacunas = signal<IVacunaProxima[]>([]);
  readonly columnas = ['vacuna', 'mascota', 'propietario', 'fecha', 'estado', 'accion'];
  dias = 30;

  constructor() {
    this.cargar();
  }
  cargar(): void {
    this.service
      .obtenerVacunasProximas(this.empresaId, Math.min(365, Math.max(0, Number(this.dias) || 0)))
      .subscribe((items) => this.vacunas.set(items));
  }

  marcarNotificada(item: IVacunaProxima): void {
    if (item.atencion_Id === undefined || item.vacunaIndex === undefined) return;
    this.service
      .marcarVacunaNotificada(String(item.atencion_Id), item.vacunaIndex)
      .subscribe(() => this.cargar());
  }
}
