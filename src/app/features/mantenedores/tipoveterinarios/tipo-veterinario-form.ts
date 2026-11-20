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
import { ITipoVeterinario } from './tipo-veterinario.interface';
import { TipoVeterinarioService } from './tipo-veterinario.service';

@Component({
  selector: 'app-tipo-veterinario-form',
  standalone: true,
  templateUrl: './tipo-veterinario-form.html',
  styleUrls: ['./tipo-veterinario-form.scss'],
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
export default class TipoVeterinarioForm {
  readonly data = inject<Partial<ITipoVeterinario>>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<TipoVeterinarioForm>);
  private readonly tipoVeterinarioService = inject(TipoVeterinarioService);
  private readonly storage = inject(StorageService);

  readonly empresaId = this.obtenerEmpresaId();
  readonly guardando = signal(false);
  readonly tipoVeterinarioModel = signal<ITipoVeterinario>({
    _id: this.data?._id,
    descripcion: this.data?.descripcion ?? '',
    sigla: this.data?.sigla ?? '',
    idEmpresa: this.data?.idEmpresa ?? this.empresaId,
    usuarioCreo: this.data?.usuarioCreo ?? this.obtenerUsuarioId(),
    estado: this.data?.estado ?? 'Activo',
  });
  readonly isEditing = computed(() => !!this.tipoVeterinarioModel()._id);

  readonly tipoVeterinarioForm = form(this.tipoVeterinarioModel, (schema) => {
    required(schema.descripcion, { message: 'Descripción es requerida' });
    required(schema.sigla, { message: 'Sigla es requerida' });
  });

  readonly isFormInvalid = computed(() => !this.tipoVeterinarioForm().valid());

  obtenerEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  onDescriptionChange(descripcion: string): void {
    this.tipoVeterinarioModel.update((prev) => ({ ...prev, descripcion }));
  }

  onSiglaChange(sigla: string): void {
    this.tipoVeterinarioModel.update((prev) => ({ ...prev, sigla }));
  }

  guardar(): void {
    if (this.isFormInvalid() || this.guardando()) {
      return;
    }

    this.guardando.set(true);
    const { _id, fechaHora_crea, fechaHora_modifica, usuarioModifica, ...payload } =
      this.tipoVeterinarioModel();

    if (_id) {
      this.tipoVeterinarioService.update(_id, payload).subscribe({
        next: (tipoVeterinario) => {
          this.guardando.set(false);
          this.dialogRef.close(tipoVeterinario);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.tipoVeterinarioService.create(payload).subscribe({
      next: (tipoVeterinario) => {
        this.guardando.set(false);
        this.dialogRef.close(tipoVeterinario);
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
