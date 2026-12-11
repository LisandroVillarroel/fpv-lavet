import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { CatalogoClinicoService } from '@features/mantenedores/catalogo-clinico/catalogo-clinico.service';
import { ICatalogoClinico } from '@features/mantenedores/catalogo-clinico/catalogo-clinico.interface';

export interface MotivoDiagnosticoDialogData {
  tipoCatalogoClinico_Id: string;
  empresa_Id: string;
  titulo?: string;
}

@Component({
  selector: 'app-motivo-diagnostico-popup',
  standalone: true,
  template: `
    <app-TituloComponentePopup
      [titulo]="'Crear ' + (dialogData.titulo || 'registro')"
    />

    <mat-dialog-content>
      <form class="form-container">
        <mat-form-field class="full-width">
          <mat-label>Nombre</mat-label>
          <input
            matInput
            [ngModel]="catalogoModel().nombre"
            (ngModelChange)="onNombreChange($event)"
            name="nombre"
            placeholder="Ingrese el nombre"
          />
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Descripción</mat-label>
          <textarea
            matInput
            [ngModel]="catalogoModel().descripcion ?? ''"
            (ngModelChange)="onDescripcionChange($event)"
            name="descripcion"
            placeholder="Ingrese la descripción (opcional)"
            rows="4"
          ></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="cancelar()">Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        type="button"
        [disabled]="isFormInvalid() || guardando()"
        (click)="guardar()"
      >
        {{ guardando() ? 'Guardando...' : 'Guardar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .form-container {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        padding: 1.5rem 0.5rem 0.5rem;
      }

      .full-width {
        width: 100%;
      }
    `,
  ],
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    FormsModule,
    TituloComponentePopup,
  ],
})
export class MotivoDiagnosticoPopupComponent {
  readonly dialogData = inject<MotivoDiagnosticoDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<MotivoDiagnosticoPopupComponent>);
  private readonly catalogoService = inject(CatalogoClinicoService);
  private readonly storage = inject(StorageService);

  readonly catalogoModel = signal<ICatalogoClinico>({
    tipoCatalogoClinico_Id: this.dialogData.tipoCatalogoClinico_Id,
    empresa_Id: this.dialogData.empresa_Id,
    nombre: '',
    descripcion: '',
    codigo: '',
    precio: 0,
    estado: 'Activo',
    usuarioCrea_id: this.getUsuarioId(),
  });

  readonly catalogoForm = form(this.catalogoModel, (schema) => {
    required(schema.nombre, { message: 'Nombre es requerido' });
  });

  readonly isFormInvalid = computed(() => !this.catalogoForm().valid());
  readonly guardando = signal(false);

  getUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  generateCodigoFromNombre(nombre: string): string {
    // Genera un código a partir del nombre: elimina espacios, caracteres especiales, convierte a mayúsculas
    return nombre
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '_')
      .substring(0, 50);
  }

  onNombreChange(nombre: string) {
    this.catalogoModel.update((prev) => ({
      ...prev,
      nombre,
      codigo: this.generateCodigoFromNombre(nombre),
    }));
  }

  onDescripcionChange(descripcion: string) {
    this.catalogoModel.update((prev) => ({ ...prev, descripcion }));
  }

  guardar() {
    if (this.isFormInvalid() || this.guardando()) {
      return;
    }

    this.guardando.set(true);
    const { _id, usuarioCrea_id, fechaHora_Crea, fechaHora_Modifica, ...toSend } =
      this.catalogoModel();

    this.catalogoService.create(toSend as Partial<ICatalogoClinico>).subscribe({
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
}
