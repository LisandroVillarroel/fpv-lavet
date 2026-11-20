import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { NotificacioAlertnService } from '@shared/servicios/notificacionAlert';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { IEsquemaVacuna, IDosis } from './esquema-vacuna.interface';
import { EsquemaVacunasService } from './esquema-vacunas.service';

@Component({
  selector: 'app-esquema-vacuna-form',
  standalone: true,
  templateUrl: './esquema-vacuna-form.html',
  styleUrls: ['./esquema-vacuna-form.scss'],
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
    TituloComponentePopup,
  ],
})
export default class EsquemaVacunaForm {
  readonly data = inject<Partial<IEsquemaVacuna>>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<EsquemaVacunaForm>);
  private readonly esquemaVacunasService = inject(EsquemaVacunasService);
  private readonly storage = inject(StorageService);
  private readonly notificacion = inject(NotificacioAlertnService);

  readonly empresaId = this.obtenerEmpresaId();
  readonly guardando = signal(false);
  readonly esquemaModel = signal<IEsquemaVacuna>({
    _id: this.data?._id,
    nombre: this.data?.nombre ?? '',
    descripcion: this.data?.descripcion ?? '',
    dosis: this.data?.dosis ?? [{ numeroDosis: 1, mesesDesdePrimera: 0, descripcion: 'Primera dosis' }],
    empresa_Id: this.data?.empresa_Id ?? this.empresaId,
    usuarioCrea_id: this.data?.usuarioCrea_id ?? this.obtenerUsuarioId(),
    estado: this.data?.estado ?? 'Activo',
  });
  readonly isEditing = computed(() => !!this.esquemaModel()._id);
  readonly isNombreValid = computed(() => this.esquemaModel().nombre?.trim().length > 0);
  readonly isFormInvalid = computed(() => !this.isNombreValid());

  obtenerEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  onNombreChange(nombre: string): void {
    this.esquemaModel.update((prev) => ({ ...prev, nombre }));
  }

  onDescripcionChange(descripcion: string): void {
    this.esquemaModel.update((prev) => ({ ...prev, descripcion }));
  }

  agregarDosis(): void {
    this.esquemaModel.update((prev) => ({
      ...prev,
      dosis: [
        ...prev.dosis,
        {
          numeroDosis: (prev.dosis?.length ?? 0) + 1,
          mesesDesdePrimera: (prev.dosis?.[prev.dosis.length - 1]?.mesesDesdePrimera ?? 0) + 3,
          descripcion: `Dosis ${(prev.dosis?.length ?? 0) + 1}`,
        },
      ],
    }));
  }

  eliminarDosis(index: number): void {
    this.esquemaModel.update((prev) => ({
      ...prev,
      dosis: prev.dosis.filter((_, i) => i !== index),
    }));
  }

  actualizarDosis(index: number, campo: keyof IDosis, valor: any): void {
    this.esquemaModel.update((prev) => {
      const dosis = [...prev.dosis];
      dosis[index] = { ...dosis[index], [campo]: valor };
      return { ...prev, dosis };
    });
  }

  guardar(): void {
    if (this.isFormInvalid() || this.guardando()) {
      return;
    }

    this.guardando.set(true);
    const { _id, fechaHora_Crea, fechaHora_Modifica, usuarioModifica_id, ...payload } =
      this.esquemaModel();

    if (_id) {
      this.esquemaVacunasService.update(_id, payload).subscribe({
        next: () => {
          this.guardando.set(false);
          this.notificacion.success('Esquema actualizado correctamente', '');
          this.dialogRef.close(this.esquemaModel());
        },
        error: () => {
          this.guardando.set(false);
          this.notificacion.error('Error al actualizar el esquema', '');
        },
      });
      return;
    }

    this.esquemaVacunasService.create(payload as IEsquemaVacuna).subscribe({
      next: () => {
        this.guardando.set(false);
        this.notificacion.success('Esquema creado correctamente', '');
        this.dialogRef.close(this.esquemaModel());
      },
      error: () => {
        this.guardando.set(false);
        this.notificacion.error('Error al crear el esquema', '');
      },
    });
  }

  cancelar(): void {
    this.dialogRef.close();
  }
}
