import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { ITipoAtencion } from './tipo-atencion.interface';
import { TiposAtencionService } from './tipos-atencion.service';

@Component({
  selector: 'app-tipo-atencion-form',
  standalone: true,
  templateUrl: './tipo-atencion-form.html',
  styleUrls: ['./tipo-atencion-form.scss'],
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
export default class TipoAtencionForm {
  readonly data = inject<Partial<ITipoAtencion>>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<TipoAtencionForm>);
  private readonly tiposAtencionService = inject(TiposAtencionService);
  private readonly storage = inject(StorageService);

  readonly empresaId = this.obtenerEmpresaId();
  readonly guardando = signal(false);
  readonly tipoAtencionModel = signal<ITipoAtencion>({
    _id: this.data?._id,
    nombre: this.data?.nombre ?? '',
    tarifaBase: this.data?.tarifaBase ?? 0,
    descripcion: this.data?.descripcion ?? '',
    empresa_Id: this.data?.empresa_Id ?? this.empresaId,
    usuarioCrea_id: this.data?.usuarioCrea_id ?? this.obtenerUsuarioId(),
    estado: this.data?.estado ?? 'Activo',
  });
  readonly isEditing = computed(() => !!this.tipoAtencionModel()._id);

  readonly tipoAtencionForm = form(this.tipoAtencionModel, (schema) => {
    required(schema.nombre, { message: 'Nombre es requerido' });
  });

  readonly isFormInvalid = computed(() => {
    const tarifa = this.tipoAtencionModel().tarifaBase;
    return !this.tipoAtencionForm().valid() || tarifa == null || !Number.isSafeInteger(tarifa) || tarifa < 0;
  });

  onTarifaChange(tarifa: number | null): void {
    this.tipoAtencionModel.update((prev) => ({ ...prev, tarifaBase: tarifa ?? undefined }));
  }

  obtenerEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  onNombreChange(nombre: string): void {
    this.tipoAtencionModel.update((prev) => ({ ...prev, nombre }));
  }

  onDescripcionChange(descripcion: string): void {
    this.tipoAtencionModel.update((prev) => ({ ...prev, descripcion }));
  }

  guardar(): void {
    if (this.isFormInvalid() || this.guardando()) {
      return;
    }

    this.guardando.set(true);
    const { _id, fechaHora_Crea, fechaHora_Modifica, usuarioModifica_id, ...payload } =
      this.tipoAtencionModel();

    if (_id) {
      this.tiposAtencionService.update(_id, payload).subscribe({
        next: (tipoAtencion) => {
          this.guardando.set(false);
          this.dialogRef.close(tipoAtencion);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.tiposAtencionService.create(payload).subscribe({
      next: (tipoAtencion) => {
        this.guardando.set(false);
        this.dialogRef.close(tipoAtencion);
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
