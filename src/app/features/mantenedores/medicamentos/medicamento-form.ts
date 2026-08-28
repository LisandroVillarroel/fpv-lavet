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
import { IMedicamento } from './medicamento.interface';
import { MedicamentosService } from './medicamentos.service';

@Component({
  selector: 'app-medicamento-form',
  standalone: true,
  templateUrl: './medicamento-form.html',
  styleUrls: ['./medicamento-form.scss'],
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
export default class MedicamentoForm {
  readonly data = input<Partial<IMedicamento>>();
  private readonly dialogRef = inject(MatDialogRef<MedicamentoForm>);
  private readonly medicamentosService = inject(MedicamentosService);
  private readonly storage = inject(StorageService);

  readonly empresaId = this.obtenerEmpresaId();
  readonly guardando = signal(false);
  readonly medicamentoModel = signal<IMedicamento>({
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
        this.medicamentoModel.set({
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

  readonly medicamentoForm = form(this.medicamentoModel, (schema) => {
    required(schema.nombre, { message: 'Nombre es requerido' });
    required(schema.precio, { message: 'Precio es requerido' });
  });

  readonly isFormInvalid = computed(() => !this.medicamentoForm().valid());

  obtenerEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  onNombreChange(nombre: string): void {
    this.medicamentoModel.update((prev) => ({ ...prev, nombre }));
  }

  onDescripcionChange(descripcion: string): void {
    this.medicamentoModel.update((prev) => ({ ...prev, descripcion }));
  }

  onPrecioChange(precio: number | string | null): void {
    this.medicamentoModel.update((prev) => ({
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
      this.medicamentoModel();

    if (_id) {
      this.medicamentosService.update(_id, payload).subscribe({
        next: (medicamento) => {
          this.guardando.set(false);
          this.dialogRef.close(medicamento);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.medicamentosService.create(payload).subscribe({
      next: (medicamento) => {
        this.guardando.set(false);
        this.dialogRef.close(medicamento);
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
