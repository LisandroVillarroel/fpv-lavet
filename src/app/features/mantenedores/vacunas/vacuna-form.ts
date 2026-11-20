import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { IVacuna } from './vacuna.interface';
import { VacunasService } from './vacunas.service';
import { EsquemaVacunasService } from '@features/mantenedores/esquema-vacunas/esquema-vacunas.service';
import { IEsquemaVacuna } from '@features/mantenedores/esquema-vacunas/esquema-vacuna.interface';

@Component({
  selector: 'app-vacuna-form',
  standalone: true,
  templateUrl: './vacuna-form.html',
  styleUrls: ['./vacuna-form.scss'],
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    FormsModule,
    TituloComponentePopup,
  ],
})
export default class VacunaForm implements OnInit {
  readonly data = inject<Partial<IVacuna>>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<VacunaForm>);
  private readonly vacunasService = inject(VacunasService);
  private readonly esquemaVacunasService = inject(EsquemaVacunasService);
  private readonly storage = inject(StorageService);

  readonly empresaId = this.obtenerEmpresaId();
  readonly guardando = signal(false);
  readonly esquemas = signal<IEsquemaVacuna[]>([]);
  
  readonly vacunaModel = signal<IVacuna>({
    _id: this.data?._id,
    nombre: this.data?.nombre ?? '',
    descripcion: this.data?.descripcion ?? '',
    precio: this.data?.precio ?? 0,
    esquemaVacuna_Id: this.data?.esquemaVacuna_Id,
    empresa_Id: this.data?.empresa_Id ?? this.empresaId,
    usuarioCrea_id: this.data?.usuarioCrea_id ?? this.obtenerUsuarioId(),
    estado: this.data?.estado ?? 'Activo',
  });
  readonly isEditing = computed(() => !!this.vacunaModel()._id);

  readonly vacunaForm = form(this.vacunaModel, (schema) => {
    required(schema.nombre, { message: 'Nombre es requerido' });
  });

  readonly isFormInvalid = computed(() => !this.vacunaForm().valid());

  ngOnInit(): void {
    this.cargarEsquemas();
  }

  cargarEsquemas(): void {
    this.esquemaVacunasService.getAll(this.empresaId).subscribe({
      next: (esquemas) => {
        this.esquemas.set(esquemas);
      },
      error: () => {
        this.esquemas.set([]);
      },
    });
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
    this.vacunaModel.update((prev) => ({ ...prev, nombre }));
  }

  onDescripcionChange(descripcion: string): void {
    this.vacunaModel.update((prev) => ({ ...prev, descripcion }));
  }

  onPrecioChange(precio: string): void {
    const precioNum = parseFloat(precio) || 0;
    this.vacunaModel.update((prev) => ({ ...prev, precio: Math.max(0, precioNum) }));
  }

  onEsquemaChange(esquemaVacuna_Id: string): void {
    this.vacunaModel.update((prev) => ({ ...prev, esquemaVacuna_Id: esquemaVacuna_Id || undefined }));
  }

  guardar(): void {
    if (this.isFormInvalid() || this.guardando()) {
      return;
    }

    this.guardando.set(true);
    const { _id, fechaHora_Crea, fechaHora_Modifica, usuarioModifica_id, ...payload } =
      this.vacunaModel();

    if (_id) {
      this.vacunasService.update(_id, payload).subscribe({
        next: (vacuna) => {
          this.guardando.set(false);
          this.dialogRef.close(vacuna);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.vacunasService.create(payload).subscribe({
      next: (vacuna) => {
        this.guardando.set(false);
        this.dialogRef.close(vacuna);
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
