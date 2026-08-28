import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { IProcedimiento } from './procedimiento.interface';
import { ProcedimientosService } from './procedimientos.service';

@Component({
  selector: 'app-procedimiento-form',
  standalone: true,
  templateUrl: './procedimiento-form.html',
  styleUrls: ['./procedimiento-form.scss'],
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    FormsModule,
    TituloComponentePopup,
  ],
})
export default class ProcedimientoForm {
  readonly data = input<Partial<IProcedimiento>>();
  private readonly dialogRef = inject(MatDialogRef<ProcedimientoForm>);
  private readonly procedimientosService = inject(ProcedimientosService);
  private readonly storage = inject(StorageService);

  readonly empresaId = this.obtenerEmpresaId();
  readonly guardando = signal(false);
  readonly procedimientoModel = signal<IProcedimiento>({
    _id: this.data()?._id,
    nombre: this.data()?.nombre ?? '',
    descripcion: this.data()?.descripcion ?? '',
    precio: this.data()?.precio ?? 0,
    empresa_Id: this.data()?.empresa_Id ?? this.empresaId,
    usuarioCrea_id: this.data()?.usuarioCrea_id ?? this.obtenerUsuarioId(),
    estado: this.data()?.estado ?? 'Activo',
  });

  constructor() {
    effect(
      () => {
        const data = this.data();
        this.procedimientoModel.set({
          _id: data?._id,
          nombre: data?.nombre ?? '',
          descripcion: data?.descripcion ?? '',
          precio: data?.precio ?? 0,
          empresa_Id: data?.empresa_Id ?? this.empresaId,
          usuarioCrea_id: data?.usuarioCrea_id ?? this.obtenerUsuarioId(),
          estado: data?.estado ?? 'Activo',
        });
      },
      { allowSignalWrites: true },
    );
  }

  readonly procedimientoForm = form(this.procedimientoModel, (schema) => {
    required(schema.nombre, { message: 'Nombre es requerido' });
    required(schema.precio, { message: 'Precio es requerido' });
  });

  readonly isFormInvalid = computed(() => !this.procedimientoForm().valid());

  obtenerEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  onNombreChange(nombre: string): void {
    this.procedimientoModel.update((prev) => ({ ...prev, nombre }));
  }

  onDescripcionChange(descripcion: string): void {
    this.procedimientoModel.update((prev) => ({ ...prev, descripcion }));
  }

  onPrecioChange(precio: number | string | null): void {
    this.procedimientoModel.update((prev) => ({
      ...prev,
      precio: this.normalizarPrecio(precio),
    }));
  }

  formatearPrecio(precio: number): string {
    return new Intl.NumberFormat('es-CL', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(precio || 0);
  }

  private normalizarPrecio(precio: number | string | null): number {
    if (typeof precio === 'number') {
      return Number.isFinite(precio) ? Math.max(0, Math.trunc(precio)) : 0;
    }

    const digitos = String(precio ?? '').replace(/\D/g, '');
    if (!digitos) {
      return 0;
    }

    return Math.max(0, Number.parseInt(digitos, 10));
  }

  guardar(): void {
    if (this.isFormInvalid() || this.guardando()) {
      return;
    }

    this.guardando.set(true);
    const { _id, fechaHora_Crea, fechaHora_Modifica, usuarioModifica_id, ...payload } =
      this.procedimientoModel();

    if (_id) {
      this.procedimientosService.update(_id, payload).subscribe({
        next: (procedimiento) => {
          this.guardando.set(false);
          this.dialogRef.close(procedimiento);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.procedimientosService.create(payload).subscribe({
      next: (procedimiento) => {
        this.guardando.set(false);
        this.dialogRef.close(procedimiento);
      },
      error: () => {
        this.guardando.set(false);
      },
    });
  }

  cancelar(): void {
    this.dialogRef.close();
  }
}
