import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { form, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { CatalogoClinicoService } from './catalogo-clinico.service';
import { ICatalogoClinico } from './catalogo-clinico.interface';
import { TipoCatalogoClinicoService } from '@features/mantenedores/tipos-catalogo-clinico/tipo-catalogo-clinico.service';
import { ITipoCatalogoClinico } from '@features/mantenedores/tipos-catalogo-clinico/tipo-catalogo-clinico.interface';

@Component({
  selector: 'app-catalogo-clinico-popup',
  standalone: true,
  template: `
    <app-TituloComponentePopup
      [titulo]="isEditing() ? 'Editar registro' : 'Nuevo registro'"
    />

    <mat-dialog-content>
      <form class="grid-form" (submit)="guardar()">
        <mat-form-field>
          <mat-label>Tipo</mat-label>
          <mat-select
            [ngModel]="catalogoModel().tipoCatalogoClinico_Id || ''"
            (ngModelChange)="onTipoCatalogoChange($event)"
            name="tipo"
          >
            @for (tipo of tiposCatalogo(); track tipo._id) {
              <mat-option [value]="tipo._id">{{ tipo.nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field>
          <mat-label>Código</mat-label>
          <input
            matInput
            [ngModel]="catalogoModel().codigo"
            (ngModelChange)="onCodigoChange($event)"
            name="codigo"
          />
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Precio</mat-label>
          <input
            matInput
            type="number"
            [ngModel]="catalogoModel().precio ?? 0"
            (ngModelChange)="onPrecioChange($event)"
            name="precio"
          />
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Nombre</mat-label>
          <input
            matInput
            [ngModel]="catalogoModel().nombre"
            (ngModelChange)="onNombreChange($event)"
            name="nombre"
          />
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Descripción</mat-label>
          <textarea
            matInput
            [ngModel]="catalogoModel().descripcion ?? ''"
            (ngModelChange)="onDescripcionChange($event)"
            name="descripcion"
            rows="3"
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
      .grid-form {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        padding: 1.5rem 0.5rem 0.5rem;
      }
      .grid-form mat-form-field {
        width: 100%;
      }
    `,
  ],
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    FormsModule,
    TituloComponentePopup,
  ],
})
export class CatalogoClinicoPopupComponent {
  readonly data = inject<Partial<ICatalogoClinico>>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<CatalogoClinicoPopupComponent>);
  readonly catalogoService = inject(CatalogoClinicoService);
  readonly storage = inject(StorageService);
  private readonly tipoCatalogoService = inject(TipoCatalogoClinicoService);
  readonly tiposCatalogo = toSignal(this.tipoCatalogoService.getAll(this.getEmpresaId()), {
    initialValue: [] as ITipoCatalogoClinico[],
  });

  readonly catalogoModel = signal<ICatalogoClinico>({
    _id: this.data?._id,
    tipoCatalogoClinico_Id: this.extractTipoId(this.data?.tipoCatalogoClinico_Id),
    codigo: this.data?.codigo ?? '',
    nombre: this.data?.nombre ?? '',
    precio: this.data?.precio ?? 0,
    descripcion: this.data?.descripcion ?? '',
    empresa_Id: this.data?.empresa_Id ?? this.getEmpresaId(),
    estado: this.data?.estado ?? 'Activo',
    usuarioCrea_id: this.data?.usuarioCrea_id ?? this.getUsuarioId(),
  });

  readonly catalogoForm = form(this.catalogoModel, (schema) => {
    required(schema.tipoCatalogoClinico_Id, { message: 'Tipo es requerido' });
    required(schema.codigo, { message: 'Código es requerido' });
    required(schema.nombre, { message: 'Nombre es requerido' });
  });

  readonly isFormInvalid = computed(() => !this.catalogoForm().valid());
  readonly isEditing = computed(() => !!this.catalogoModel()._id);
  readonly guardando = signal(false);

  getEmpresaId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?.empresa?.empresaId || '';
  }

  getUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  private extractTipoId(tipo: ICatalogoClinico['tipoCatalogoClinico_Id'] | undefined): string {
    if (!tipo) return '';
    return typeof tipo === 'string' ? tipo : tipo._id;
  }

  onTipoCatalogoChange(tipoId: string) {
    const tipo = this.tiposCatalogo().find((item) => item._id === tipoId);
    this.catalogoModel.update((prev) => ({
      ...prev,
      tipoCatalogoClinico_Id: tipoId,
    }));
  }

  onCodigoChange(codigo: string) {
    this.catalogoModel.update((prev) => ({ ...prev, codigo }));
  }

  onNombreChange(nombre: string) {
    this.catalogoModel.update((prev) => ({ ...prev, nombre }));
  }

  onDescripcionChange(descripcion: string) {
    this.catalogoModel.update((prev) => ({ ...prev, descripcion }));
  }

  onPrecioChange(precio: number) {
    this.catalogoModel.update((prev) => ({ ...prev, precio: Number(precio) || 0 }));
  }

  guardar() {
    if (this.isFormInvalid() || this.guardando()) {
      return;
    }

    this.guardando.set(true);
    const { _id, usuarioCrea_id, fechaHora_Crea, fechaHora_Modifica, ...toSend } =
      this.catalogoModel();

    const request$ = _id
      ? this.catalogoService.update(_id, toSend)
      : this.catalogoService.create(toSend);

    request$.subscribe({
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
