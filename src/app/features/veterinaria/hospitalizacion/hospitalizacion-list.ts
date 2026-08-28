import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { HospitalizacionService } from './hospitalizacion.service';
import { IEvolucionHospitalizacion, IHospitalizacion } from './hospitalizacion.interface';
import { AtencionesService } from '@features/veterinaria/atenciones/atenciones.service';
import { IAtencion } from '@features/veterinaria/atenciones/atencion.interface';

@Component({
  selector: 'app-hospitalizacion-list',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    MatDialogModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    TituloComponentePopup,
  ],
  template: `
    <app-TituloComponentePopup [titulo]="'HOSPITALIZACIONES'" />
    <section class="hospitalizacion-page">
      <button mat-flat-button color="primary" (click)="nueva()">Nueva hospitalización</button>
      <mat-form-field appearance="outline"
        ><mat-label>Empresa</mat-label><input matInput [value]="empresaId" readonly title="Empresa"
      /></mat-form-field>
      <mat-form-field appearance="outline"
        ><mat-icon matPrefix>search</mat-icon><mat-label>Buscar</mat-label
        ><input
          matInput
          (input)="filtrar($event)"
          placeholder="Ficha, box o estado"
          title="Buscar hospitalizaciones"
      /></mat-form-field>
      <table mat-table [dataSource]="hospitalizaciones()">
        <ng-container matColumnDef="ficha"
          ><th mat-header-cell *matHeaderCellDef>Ficha</th>
          <td mat-cell *matCellDef="let item">{{ item.ficha_Id }}</td></ng-container
        >
        <ng-container matColumnDef="ingreso"
          ><th mat-header-cell *matHeaderCellDef>Ingreso</th>
          <td mat-cell *matCellDef="let item">
            {{ item.fechaIngreso | date: 'dd/MM/yyyy HH:mm' }}
          </td></ng-container
        >
        <ng-container matColumnDef="box"
          ><th mat-header-cell *matHeaderCellDef>Box</th>
          <td mat-cell *matCellDef="let item">{{ item.box || '-' }}</td></ng-container
        >
        <ng-container matColumnDef="estado"
          ><th mat-header-cell *matHeaderCellDef>Estado</th>
          <td mat-cell *matCellDef="let item">{{ item.estado }}</td></ng-container
        >
        <ng-container matColumnDef="acciones"
          ><th mat-header-cell *matHeaderCellDef>Acciones</th>
          <td mat-cell *matCellDef="let item">
            <button mat-icon-button matTooltip="Ver evoluciones" (click)="verEvoluciones(item)">
              <mat-icon>timeline</mat-icon></button
            ><button
              mat-icon-button
              matTooltip="Registrar evolución"
              (click)="registrarEvolucion(item)"
            >
              <mat-icon>add_comment</mat-icon></button
            ><button mat-icon-button matTooltip="Editar" (click)="editar(item)">
              <mat-icon>edit</mat-icon></button
            ><button mat-icon-button matTooltip="Eliminar" (click)="eliminar(item)">
              <mat-icon>delete</mat-icon>
            </button>
          </td></ng-container
        >
        <tr mat-header-row *matHeaderRowDef="columnas"></tr>
        <tr mat-row *matRowDef="let row; columns: columnas"></tr>
      </table>
    </section>
  `,
  styles: [
    `
      .hospitalizacion-page {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1rem;
      }
      table {
        width: 100%;
      }
    `,
  ],
})
export default class HospitalizacionList {
  private readonly storage = inject(StorageService);
  private readonly service = inject(HospitalizacionService);
  private readonly dialog = inject(MatDialog);
  private readonly atencionesService = inject(AtencionesService);
  readonly empresaId =
    this.storage.get<loginInterface>('sesion-lavet')?.user?.empresa?.empresaId || '';
  readonly columnas = ['ficha', 'ingreso', 'box', 'estado', 'acciones'];
  readonly hospitalizaciones = signal<IHospitalizacion[]>([]);
  private registros: IHospitalizacion[] = [];
  readonly atenciones = signal<IAtencion[]>([]);

  constructor() {
    if (this.empresaId) {
      this.service.listar(this.empresaId).subscribe((items) => {
        this.registros = items;
        this.hospitalizaciones.set(items);
      });
      this.atencionesService
        .obtenerPorEmpresa(this.empresaId)
        .subscribe((items) => this.atenciones.set(items));
    }
  }

  nueva(): void {
    this.dialog
      .open(HospitalizacionFormDialog, {
        width: '620px',
        data: { atenciones: this.atenciones(), empresaId: this.empresaId },
      })
      .afterClosed()
      .subscribe((ok) => ok && this.recargar());
  }

  editar(item: IHospitalizacion): void {
    this.dialog
      .open(HospitalizacionFormDialog, {
        width: '620px',
        data: { ...item, atenciones: this.atenciones(), empresaId: this.empresaId },
      })
      .afterClosed()
      .subscribe((ok) => ok && this.recargar());
  }

  eliminar(item: IHospitalizacion): void {
    if (!item._id || !confirm('¿Eliminar esta hospitalización?')) return;
    this.service.eliminar(item._id).subscribe(() => this.recargar());
  }

  private recargar(): void {
    this.service.listar(this.empresaId).subscribe((items) => {
      this.registros = items;
      this.hospitalizaciones.set(items);
    });
  }

  filtrar(event: Event): void {
    const termino = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.hospitalizaciones.set(
      this.registros.filter((item) =>
        [item.ficha_Id, item.box, item.estado, item.motivo].some((value) =>
          value?.toLowerCase().includes(termino),
        ),
      ),
    );
  }

  verEvoluciones(item: IHospitalizacion): void {
    if (!item._id) return;
    this.service
      .listarEvoluciones(item._id)
      .subscribe((evoluciones) =>
        this.dialog.open(EvolucionesDialog, {
          data: { evoluciones, hospitalizacionId: item._id },
          width: '680px',
        }),
      );
  }

  registrarEvolucion(item: IHospitalizacion): void {
    if (!item._id) return;
    this.dialog.open(EvolucionFormDialog, { data: item._id, width: '560px' });
  }
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `<h2 mat-dialog-title>Evoluciones</h2>
    <mat-dialog-content>
      @for (item of data.evoluciones; track item._id) {
        <p>
          <strong>{{ item.fechaHora | date: 'dd/MM/yyyy HH:mm' }}</strong>
          {{ item.estadoPaciente || '' }} {{ item.observaciones || 'Sin observaciones' }}
        </p>
      }
      @if (!data.evoluciones.length) {
        <p>Sin evoluciones registradas.</p>
      }</mat-dialog-content
    ><mat-dialog-actions align="end"
      ><button mat-button mat-dialog-close>Cerrar</button></mat-dialog-actions
    >`,
})
class EvolucionesDialog {
  readonly data = inject<{ evoluciones: IEvolucionHospitalizacion[]; hospitalizacionId: string }>(
    MAT_DIALOG_DATA,
  );
}

@Component({
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `<h2 mat-dialog-title>Registrar evolución</h2>
    <mat-dialog-content
      ><mat-form-field
        ><mat-label>Temperatura</mat-label
        ><input matInput type="number" [(ngModel)]="form.temperatura" /></mat-form-field
      ><mat-form-field
        ><mat-label>Estado del paciente</mat-label
        ><input matInput [(ngModel)]="form.estadoPaciente" /></mat-form-field
      ><mat-form-field
        ><mat-label>Observaciones</mat-label
        ><textarea
          matInput
          rows="4"
          [(ngModel)]="form.observaciones"
        ></textarea></mat-form-field></mat-dialog-content
    ><mat-dialog-actions align="end"
      ><button mat-button mat-dialog-close>Cancelar</button
      ><button mat-flat-button color="primary" (click)="guardar()">
        Guardar
      </button></mat-dialog-actions
    >`,
})
class EvolucionFormDialog {
  private readonly service = inject(HospitalizacionService);
  private readonly dialogRef = inject(MatDialogRef<EvolucionFormDialog>);
  readonly hospitalizacionId = inject<string>(MAT_DIALOG_DATA);
  readonly form: Partial<IEvolucionHospitalizacion> = {};

  guardar(): void {
    this.service
      .crearEvolucion(this.hospitalizacionId, this.form)
      .subscribe(() => this.dialogRef.close(true));
  }
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `<h2 mat-dialog-title>
      {{ data._id ? 'Editar hospitalización' : 'Nueva hospitalización' }}
    </h2>
    <mat-dialog-content
      ><mat-form-field
        ><mat-label>Atención de ingreso</mat-label
        ><mat-select [(ngModel)]="form.atencionIngreso_Id" [disabled]="!!data._id"
          ><mat-option *ngFor="let atencion of data.atenciones" [value]="atencion._id"
            >{{ atencion.fichaNombre || atencion.ficha_Id }} -
            {{ atencion.fechaAtencion | date: 'dd/MM/yyyy' }}</mat-option
          ></mat-select
        ></mat-form-field
      ><mat-form-field
        ><mat-label>Fecha de ingreso</mat-label
        ><input matInput type="datetime-local" [(ngModel)]="form.fechaIngreso" /></mat-form-field
      ><mat-form-field
        ><mat-label>Fecha de egreso</mat-label
        ><input matInput type="datetime-local" [(ngModel)]="form.fechaEgreso" /></mat-form-field
      ><mat-form-field
        ><mat-label>Estado</mat-label
        ><mat-select [(ngModel)]="form.estado"
          ><mat-option value="Activa">Activa</mat-option
          ><mat-option value="Cerrada">Cerrada</mat-option></mat-select
        ></mat-form-field
      ><mat-form-field
        ><mat-label>Box</mat-label><input matInput [(ngModel)]="form.box" /></mat-form-field
      ><mat-form-field
        ><mat-label>Motivo</mat-label><input matInput [(ngModel)]="form.motivo" /></mat-form-field
      ><mat-form-field
        ><mat-label>Observaciones</mat-label
        ><textarea
          matInput
          rows="3"
          [(ngModel)]="form.observaciones"
        ></textarea></mat-form-field></mat-dialog-content
    ><mat-dialog-actions align="end"
      ><button mat-button mat-dialog-close>Cancelar</button
      ><button mat-flat-button color="primary" (click)="guardar()">
        Guardar
      </button></mat-dialog-actions
    >`,
})
class HospitalizacionFormDialog {
  private readonly service = inject(HospitalizacionService);
  private readonly dialogRef = inject(MatDialogRef<HospitalizacionFormDialog>);
  readonly data = inject<{
    _id?: string;
    ficha_Id?: string;
    atencionIngreso_Id?: string;
    fechaIngreso?: string;
    fechaEgreso?: string;
    estado?: 'Activa' | 'Cerrada' | 'Borrado';
    box?: string;
    motivo?: string;
    observaciones?: string;
    empresaId: string;
    atenciones: IAtencion[];
  }>(MAT_DIALOG_DATA);
  readonly form: Partial<IHospitalizacion> = {
    ...this.data,
    fechaIngreso: this.data.fechaIngreso || new Date().toISOString(),
    estado: this.data.estado || 'Activa',
  };

  guardar(): void {
    const atencion = this.data.atenciones.find((item) => item._id === this.form.atencionIngreso_Id);
    const payload = {
      ...this.form,
      ficha_Id: this.form.ficha_Id || atencion?.ficha_Id,
      empresa_Id: this.data.empresaId,
    };
    const request = this.data._id
      ? this.service.actualizar(this.data._id, payload)
      : this.service.crear(payload);
    request.subscribe(() => this.dialogRef.close(true));
  }
}
