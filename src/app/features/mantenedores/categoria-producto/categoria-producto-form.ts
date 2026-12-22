import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { ICategoriaProducto } from './categoria-producto.interface';
import { CategoriaProductoService } from './categoria-producto.service';

@Component({
  selector: 'app-categoria-producto-form',
  standalone: true,
  templateUrl: './categoria-producto-form.html',
  styleUrls: ['./categoria-producto-form.scss'],
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, FormsModule],
})
export class CategoriaProductoForm {
  readonly data = input<Partial<ICategoriaProducto>>();
  readonly dialogRef = inject(MatDialogRef<CategoriaProductoForm>);
  readonly categoriaProductoService = inject(CategoriaProductoService);
  readonly storage = inject(StorageService);

  readonly categoriaModel = signal<ICategoriaProducto>({
    _id: this.data()?._id,
    nombre: this.data()?.nombre ?? '',
    descripcion: this.data()?.descripcion ?? '',
    empresa_Id: this.data()?.empresa_Id ?? this.getEmpresaId(),
    estado: this.data()?.estado ?? 'Activo',
    usuarioCrea_id: this.data()?.usuarioCrea_id ?? this.getUsuarioId(),
  });

  ngOnChanges() {
    this.categoriaModel.set({
      _id: this.data()?._id,
      nombre: this.data()?.nombre ?? '',
      descripcion: this.data()?.descripcion ?? '',
      empresa_Id: this.data()?.empresa_Id ?? this.getEmpresaId(),
      estado: this.data()?.estado ?? 'Activo',
      usuarioCrea_id: this.data()?.usuarioCrea_id ?? this.getUsuarioId(),
    });
  }

  readonly categoriaForm = form(this.categoriaModel, (schema) => {
    required(schema.nombre, { message: 'Nombre es requerido' });
  });

  readonly isFormInvalid = computed(() => !this.categoriaForm().valid());
  readonly guardando = signal(false);

  onNombreChange(nombre: string) {
    this.categoriaModel.update((prev) => ({ ...prev, nombre }));
  }

  onDescripcionChange(descripcion: string) {
    this.categoriaModel.update((prev) => ({ ...prev, descripcion }));
  }

  guardar() {
    if (this.isFormInvalid() || this.guardando()) return;

    this.guardando.set(true);
    const { fechaHora_Crea, fechaHora_Modifica, ...toSend } = this.categoriaModel();

    if (toSend._id) {
      this.categoriaProductoService.update(toSend._id, toSend).subscribe({
        next: (data) => {
          this.guardando.set(false);
          this.dialogRef.close(data);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.categoriaProductoService.create(toSend).subscribe({
      next: (data) => {
        this.guardando.set(false);
        this.dialogRef.close(data);
      },
      error: () => {
        this.guardando.set(false);
      },
    });
  }

  cancelar() {
    this.dialogRef.close();
  }

  private getEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  private getUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }
}
