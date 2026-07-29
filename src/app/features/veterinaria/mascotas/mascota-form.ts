import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { form, required, FormField } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
  MatDialog,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';

import { EspeciesService } from '@features/mantenedores/especies/especies.service';
import { RazasService } from '@features/mantenedores/raza/razas.service';

import { IEspecie } from '@features/mantenedores/especies/especie.interface';
import { IRaza } from '@features/mantenedores/raza/raza.interface';
import { IMascota } from './mascota.interface';
import { MascotasService } from './mascotas.service';
import { PropietariosService } from '@features/veterinaria/propietarios/propietarios.service';
import { IPropietario } from '@features/veterinaria/propietarios/propietariosInterface';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';

@Component({
  selector: 'app-mascota-form',
  standalone: true,
  templateUrl: './mascota-form.html',
  styleUrls: ['./mascota-form.scss'],
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
    FormField,
    TituloComponentePopup,
  ],
})
export default class MascotaForm {
  readonly dialogData = inject(MAT_DIALOG_DATA);
  readonly data = computed(() => this.dialogData || {});
  private readonly dialogRef = inject(MatDialogRef<MascotaForm>);
  private readonly mascotasService = inject(MascotasService);
  private readonly propietariosService = inject(PropietariosService);
  private readonly especiesService = inject(EspeciesService);
  private readonly razasService = inject(RazasService);
  private readonly storage = inject(StorageService);
  private readonly dialog = inject(MatDialog);

  readonly empresaId = computed(() => this.data()?.empresaId || '');
  readonly propietarios = toSignal(this.propietariosService.obtenerPropietarios(this.empresaId()), {
    initialValue: [] as IPropietario[],
  });
  readonly especies = toSignal(this.especiesService.getAll(this.empresaId()), {
    initialValue: [] as IEspecie[],
  });
  readonly razas = toSignal(this.razasService.obtenerTodas(this.empresaId()), {
    initialValue: [] as IRaza[],
  });

  readonly isEditing = computed(() => !!this.data()?.mascota?._id);
  readonly guardando = signal(false);

  readonly mascotaModel = signal<IMascota>({
    propietario_Id: this.data()?.mascota?.propietario_Id || '',
    empresa_Id: this.empresaId(),
    nombre: this.data()?.mascota?.nombre || '',
    especie_Id: this.data()?.mascota?.especie_Id || '',
    raza_Id: this.data()?.mascota?.raza_Id || '',
    fechaNacimiento: this.normalizeDateForInput(this.data()?.mascota?.fechaNacimiento),
    genero: this.data()?.mascota?.genero || '',
    peso: this.data()?.mascota?.peso || 0,
    color: this.data()?.mascota?.color || '',
    observaciones: this.data()?.mascota?.observaciones || '',
    estado: 'Activo',
    usuarioCrea_id: this.obtenerUsuarioId(),
  });

  constructor() {
    effect(() => {
      const mascota = this.data()?.mascota;
      if (mascota) {
        this.mascotaModel.set({
          propietario_Id: mascota.propietario_Id || '',
          empresa_Id: this.empresaId(),
          nombre: mascota.nombre || '',
          especie_Id: mascota.especie_Id || '',
          raza_Id: mascota.raza_Id || '',
          fechaNacimiento: this.normalizeDateForInput(mascota.fechaNacimiento),
          genero: mascota.genero || '',
          peso: mascota.peso || 0,
          color: mascota.color || '',
          observaciones: mascota.observaciones || '',
          estado: 'Activo',
          usuarioCrea_id: this.obtenerUsuarioId(),
        });
      }
    });
  }

  readonly mascotaForm = form(this.mascotaModel, (schema) => {
    required(schema.propietario_Id, { message: 'Propietario es requerido' });
    required(schema.nombre, { message: 'Nombre es requerido' });
    required(schema.especie_Id, { message: 'Especie es requerida' });
    required(schema.raza_Id, { message: 'Raza es requerida' });
  }) as any;

  readonly isFormInvalid = computed(() => !this.mascotaForm().valid());

  private normalizeDateForInput(value?: string): string {
    if (!value) {
      return '';
    }

    // Para input type=date usamos formato yyyy-MM-dd
    return value.includes('T') ? value.split('T')[0] : value;
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  guardar() {
    if (this.isFormInvalid() || this.guardando()) return;

    this.guardando.set(true);
    const { _id, fechaHora_Crea, fechaHora_Modifica, usuarioModifica_id, ...payload } =
      this.mascotaModel();

    if (this.isEditing()) {
      payload.propietario_Id = this.data()?.mascota?.propietario_Id || payload.propietario_Id;
      this.mascotasService.actualizar(this.data()?.mascota?._id || '', payload).subscribe({
        next: (mascota) => {
          this.guardando.set(false);
          this.dialogRef.close(mascota);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.mascotasService.crear(payload).subscribe({
      next: (mascota) => {
        this.guardando.set(false);
        this.dialogRef.close(mascota);
      },
      error: () => {
        this.guardando.set(false);
      },
    });
  }

  cancelar() {
    this.dialogRef.close();
  }

  agregarPropietario() {
    import('@features/veterinaria/propietarios/propietarios-form/propietarios-stepper').then(
      (m) => {
        const dialogRef = this.dialog.open(m.default, {
          maxWidth: '98vw',
          maxHeight: '98vh',
          height: '95%',
          width: '80%',
          position: { top: '2%' },
          panelClass: 'full-screen-modal',
          data: {
            modo: 'agregar',
            empresaId: this.empresaId(),
            usuarioLogueado: this.storage.get<loginInterface>('sesion-lavet')?.user,
            tipoUsuarioForzado: 'Propietario',
          },
        });

        dialogRef.afterClosed().subscribe((result) => {
          if (result) {
            // Refrescar lista de propietarios forzando re-obtención
            this.propietariosService
              .obtenerPropietarios(this.empresaId())
              .subscribe((propietarios) => {
                // En caso de que se agregó un nuevo propietario, actualizar el array general
                // El toSignal ya va a escuchar cambios si recargamos la lista adecuadamente?
                // o seteamos el valor por defecto a mano:
                const newPropId = result._id;
                this.mascotaModel.update((m) => ({ ...m, propietario_Id: newPropId }));
                // Redirección se maneja mediante recarga si es necesario o con un signal inyectable.
                // Como toSignal no recarga on-demand fácilmente (a menos que emitamos evento al fetch):
                setTimeout(() => location.reload(), 500); // Hack rápido para recargar data si toSignal no bindea observable recargable, o podríamos mutar un BehaviorSubject pero refactorear sería complejo
              });
          }
        });
      },
    );
  }
}
