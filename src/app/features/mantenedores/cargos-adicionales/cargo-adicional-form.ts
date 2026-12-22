import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { ICargoAdicional } from './cargo-adicional.interface';
import { CargosAdicionalesService } from './cargos-adicionales.service';

@Component({
  selector: 'app-cargo-adicional-form',
  standalone: true,
  templateUrl: './cargo-adicional-form.html',
  styleUrls: ['./cargo-adicional-form.scss'],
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
export default class CargoAdicionalForm {
  readonly data = inject<Partial<ICargoAdicional>>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<CargoAdicionalForm>);
  private readonly cargosAdicionalesService = inject(CargosAdicionalesService);
  private readonly storage = inject(StorageService);

  readonly empresaId = this.obtenerEmpresaId();
  readonly guardando = signal(false);
  readonly cargoAdicionalModel = signal<ICargoAdicional>({
    _id: this.data?._id,
    nombre: this.data?.nombre ?? '',
    descripcion: this.data?.descripcion ?? '',
    empresa_Id: this.data?.empresa_Id ?? this.empresaId,
    usuarioCrea_id: this.data?.usuarioCrea_id ?? this.obtenerUsuarioId(),
    estado: this.data?.estado ?? 'Activo',
  });
  readonly isEditing = computed(() => !!this.cargoAdicionalModel()._id);

  readonly cargoAdicionalForm = form(this.cargoAdicionalModel, (schema) => {
    required(schema.nombre, { message: 'Nombre es requerido' });
  });

  readonly isFormInvalid = computed(() => !this.cargoAdicionalForm().valid());

  obtenerEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  onNombreChange(nombre: string): void {
    this.cargoAdicionalModel.update((prev) => ({ ...prev, nombre }));
  }

  onDescripcionChange(descripcion: string): void {
    this.cargoAdicionalModel.update((prev) => ({ ...prev, descripcion }));
  }

  guardar(): void {
    if (this.isFormInvalid() || this.guardando()) {
      return;
    }

    this.guardando.set(true);
    const { _id, fechaHora_Crea, fechaHora_Modifica, usuarioModifica_id, ...payload } =
      this.cargoAdicionalModel();

    if (_id) {
      this.cargosAdicionalesService.update(_id, payload).subscribe({
        next: (cargoAdicional) => {
          this.guardando.set(false);
          this.dialogRef.close(cargoAdicional);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.cargosAdicionalesService.create(payload).subscribe({
      next: (cargoAdicional) => {
        this.guardando.set(false);
        this.dialogRef.close(cargoAdicional);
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
