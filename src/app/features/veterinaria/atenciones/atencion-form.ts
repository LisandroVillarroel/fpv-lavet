import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { form, required, FormField } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule, MatSelectChange } from '@angular/material/select';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { MascotasService } from '@features/veterinaria/mascotas/mascotas.service';
import { PropietariosService } from '@features/veterinaria/propietarios/propietarios.service';
import { IMascota } from '@features/veterinaria/mascotas/mascota.interface';
import { IPropietario } from '@features/veterinaria/propietarios/propietariosInterface';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { IAtencion } from './atencion.interface';
import { AtencionesService } from './atenciones.service';

@Component({
  selector: 'app-atencion-form',
  standalone: true,
  templateUrl: './atencion-form.html',
  styleUrls: ['./atencion-form.scss'],
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    FormsModule,
    FormField,
    TituloComponentePopup,
  ],
})
export default class AtencionForm {
  readonly dialogData = inject(MAT_DIALOG_DATA);
  readonly data = computed(() => this.dialogData || {});
  private readonly dialogRef = inject(MatDialogRef<AtencionForm>);
  private readonly atencionesService = inject(AtencionesService);
  private readonly mascotasService = inject(MascotasService);
  private readonly propietariosService = inject(PropietariosService);
  private readonly storage = inject(StorageService);

  readonly empresaId = computed(() => this.data()?.empresaId || '');
  readonly mascotas = toSignal(this.mascotasService.obtenerPorEmpresa(this.empresaId()), {
    initialValue: [] as IMascota[],
  });
  readonly propietarios = toSignal(this.propietariosService.obtenerPropietarios(this.empresaId()), {
    initialValue: [] as IPropietario[],
  });
  readonly mascotasFiltradas = computed(() => {
    const propietarioId = this.atencionModel().propietario_Id;
    if (!propietarioId) return [] as IMascota[];

    return this.mascotas().filter((mascota) => mascota.propietario_Id === propietarioId);
  });

  readonly isEditing = computed(() => !!this.data()?.atencion?._id);
  readonly guardando = signal(false);

  readonly atencionModel = signal<IAtencion>({
    mascota_Id: this.data()?.atencion?.mascota_Id || '',
    propietario_Id: this.data()?.atencion?.propietario_Id || '',
    empresa_Id: this.empresaId(),
    fechaAtencion: this.data()?.atencion?.fechaAtencion || new Date().toISOString(),
    tipoAtencion: this.data()?.atencion?.tipoAtencion || '',
    motivo: this.data()?.atencion?.motivo || '',
    diagnostico: this.data()?.atencion?.diagnostico || '',
    tratamiento: this.data()?.atencion?.tratamiento || '',
    valorTotal: this.data()?.atencion?.valorTotal || 0,
    vacunas: this.data()?.atencion?.vacunas || [],
    insumos: this.data()?.atencion?.insumos || [],
    estado: 'Activo',
    usuarioCrea_id: this.obtenerUsuarioId(),
  });

  readonly atencionForm = form(this.atencionModel, (schema) => {
    required(schema.propietario_Id, { message: 'Propietario es requerido' });
    required(schema.mascota_Id, { message: 'Mascota es requerida' });
    required(schema.tipoAtencion, { message: 'Tipo de atención es requerido' });
  }) as any;

  readonly isFormInvalid = computed(() => !this.atencionForm().valid());

  constructor() {
    effect(() => {
      const atencion = this.data()?.atencion;
      if (atencion) {
        this.atencionModel.set({
          mascota_Id: atencion.mascota_Id || '',
          propietario_Id: atencion.propietario_Id || '',
          empresa_Id: this.empresaId(),
          fechaAtencion: atencion.fechaAtencion || new Date().toISOString(),
          tipoAtencion: atencion.tipoAtencion || '',
          motivo: atencion.motivo || '',
          diagnostico: atencion.diagnostico || '',
          tratamiento: atencion.tratamiento || '',
          valorTotal: atencion.valorTotal || 0,
          vacunas: atencion.vacunas || [],
          insumos: atencion.insumos || [],
          estado: 'Activo',
          usuarioCrea_id: this.obtenerUsuarioId(),
        });
      }
    });

    effect(() => {
      const mascotaId = this.atencionModel().mascota_Id;
      const propietarioId = this.atencionModel().propietario_Id;
      if (!mascotaId) return;

      const mascotaSeleccionada = this.mascotas().find((mascota) => mascota._id === mascotaId);
      if (!mascotaSeleccionada) return;

      if (!propietarioId) {
        this.atencionModel.update((actual) => ({
          ...actual,
          propietario_Id: mascotaSeleccionada.propietario_Id || '',
        }));
        return;
      }

      if (mascotaSeleccionada.propietario_Id !== propietarioId) {
        this.atencionModel.update((actual) => ({
          ...actual,
          mascota_Id: '',
        }));
      }
    });
  }

  onPropietarioChange(event: MatSelectChange): void {
    const propietarioId = event.value || '';
    const mascotaActualId = this.atencionModel().mascota_Id;
    const mascotaPerteneceAPropietario = this.mascotas().some(
      (mascota) => mascota._id === mascotaActualId && mascota.propietario_Id === propietarioId,
    );

    this.atencionModel.update((actual) => ({
      ...actual,
      propietario_Id: propietarioId,
      mascota_Id: mascotaPerteneceAPropietario ? actual.mascota_Id : '',
    }));
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  guardar() {
    if (this.isFormInvalid() || this.guardando()) return;

    this.guardando.set(true);
    const { _id, fechaHora_Crea, fechaHora_Modifica, usuarioModifica_id, ...payload } =
      this.atencionModel();

    if (this.isEditing()) {
      this.atencionesService.actualizar(this.data()?.atencion?._id || '', payload).subscribe({
        next: (atencion) => {
          this.guardando.set(false);
          this.dialogRef.close(atencion);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.atencionesService.crear(payload).subscribe({
      next: (atencion) => {
        this.guardando.set(false);
        this.dialogRef.close(atencion);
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
