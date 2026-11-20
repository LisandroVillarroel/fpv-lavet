import { A11yModule } from '@angular/cdk/a11y';
import { Component, EventEmitter, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { FormField, email, form, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { cleanRut, formatRut, RutFormat, validateRut } from '@app/shared/utiles/rut';
import { emailCompletoValidator } from '@app/shared/utiles/validacionesGlobales';
import { ITutorFormulario } from '@features/veterinaria/tutores/tutoresInterfaceForms';
import { ITutor } from '@features/veterinaria/tutores/tutoresInterface';
import { TutoresService } from '@features/veterinaria/tutores/tutores.service';

@Component({
  selector: 'app-tutores-form',
  standalone: true,
  templateUrl: './tutores-form.html',
  styleUrls: ['./tutores-form.scss'],
  imports: [
    A11yModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    FormsModule,
    FormField,
  ],
  outputs: ['formCompleted', 'cancelarForm'],
})
export class TutoresForm {
  formCompleted = new EventEmitter<ITutor>();
  cancelarForm = new EventEmitter<void>();

  readonly data = input<{
    modo: 'agregar' | 'editar';
    tutor?: ITutor;
    empresaId?: string;
    usuarioLogueado?: { _id?: string };
    empresa?: {
      empresaId: string;
      rutEmpresa: string;
      razonSocial: string;
      nombreFantasia: string;
      tipoEmpresa?: 'Laboratorio' | 'Veterinaria' | 'Administración';
    };
  }>();

  readonly notificacion = inject(NotificacioAlertnService);
  private readonly tutoresService = inject(TutoresService);

  readonly regionesComunas = toSignal(this.tutoresService.obtenerRegionesComunas(), {
    initialValue: [],
  });

  readonly regiones = computed(() =>
    Array.from(new Set(this.regionesComunas().map((item) => item.region))).sort((a, b) =>
      a.localeCompare(b, 'es', { sensitivity: 'base' }),
    ),
  );

  readonly comunas = computed(() => {
    const regionSeleccionada = this.tutorForm.region().value();
    return (
      this.regionesComunas()
        .find((item) => this.normalizeText(item.region) === this.normalizeText(regionSeleccionada))
        ?.comuna.slice()
        .sort((a, b) =>
          a.descripcion.localeCompare(b.descripcion, 'es', { sensitivity: 'base' }),
        ) ?? []
    );
  });

  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);
  modo: 'agregar' | 'editar' = 'agregar';

  readonly tutorModel = signal<ITutorFormulario>({
    usuario: '',
    contrasena: '',
    confirmarContrasena: '',
    rutUsuario: '',
    nombres: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    email: '',
    telefono: '',
    direccion: '',
    region: '',
    comuna: '',
    tipoUsuario: 'Tutor',
    estadoUsuario: 'Activo',
  });

  readonly tutorForm = form(this.tutorModel, (schema) => {
    validate(schema.usuario, (field) => {
      // El usuario se asume que es el RUT. Por lo que si está vacío, mostrar error.
      // Si la UI deshabilita este campo o no lo muestra, no importa porque lo heredaremos del rutUsuario al enviar
      return [];
    });

    validate(schema.contrasena, (field) => {
      const value = (field.value() ?? '').trim();
      if (this.modo === 'editar') {
        return [];
      }

      const rutLimpio = cleanRut(this.tutorForm.rutUsuario().value() ?? '');
      if (!rutLimpio) {
        return [];
      }

      return value === rutLimpio
        ? []
        : [
            {
              kind: 'mismatch',
              message: 'La contraseña debe coincidir con el RUT sin puntos ni guion',
            },
          ];
    });

    required(schema.rutUsuario, { message: 'RUT es requerido' });
    validate(schema.rutUsuario, (field) => {
      const value = field.value();
      if (!value) {
        return [];
      }

      return validateRut(cleanRut(value)) ? [] : [{ kind: 'rut', message: 'RUT no es válido' }];
    });

    validate(schema.confirmarContrasena, (field) => {
      const confirmationValue = (field.value() ?? '').trim();
      const passwordValue = (this.tutorForm.contrasena().value() ?? '').trim();

      if (this.modo === 'editar' && !passwordValue) {
        return [];
      }

      if (this.modo === 'agregar') {
        const rutLimpio = cleanRut(this.tutorForm.rutUsuario().value() ?? '');
        if (!rutLimpio) {
          return [];
        }

        return confirmationValue === rutLimpio
          ? []
          : [
              {
                kind: 'mismatch',
                message: 'La confirmación debe coincidir con el RUT sin puntos ni guion',
              },
            ];
      }

      if (!passwordValue && !confirmationValue) {
        return [];
      }

      if (!confirmationValue && passwordValue) {
        return [{ kind: 'required', message: 'La confirmación es obligatoria' }];
      }

      return confirmationValue === passwordValue
        ? []
        : [{ kind: 'mismatch', message: 'Las contraseñas no coinciden' }];
    });

    required(schema.nombres, { message: 'Nombres es requerido' });
    required(schema.apellidoPaterno, { message: 'Apellido Paterno es requerido' });
    required(schema.apellidoMaterno, { message: 'Apellido Materno es requerido' });
    required(schema.email, { message: 'Email es requerido' });
    email(schema.email, { message: 'Email no es válido' });
    validate(schema.email, (field) => emailCompletoValidator(field.value() ?? ''));
    required(schema.telefono, { message: 'Teléfono es requerido' });
    required(schema.direccion, { message: 'Dirección es requerido' });
    required(schema.region, { message: 'Región es requerido' });
    required(schema.comuna, { message: 'Comuna es requerido' });
    required(schema.estadoUsuario, { message: 'Estado es requerido' });
  });

  readonly isFormInvalid = computed(() => !this.tutorForm().valid());

  constructor() {
    effect(() => {
      const data = this.data();
      if (!data) {
        return;
      }

      this.modo = data.modo ?? 'agregar';
      if (this.modo === 'editar' && data.tutor) {
        this.tutorModel.set(this.normalizeTutorFormulario(data.tutor));
      } else {
        const rutUsuarioActual = this.tutorForm.rutUsuario().value();
        this.tutorModel.update((model) => ({
          ...model,
          usuario: rutUsuarioActual ? cleanRut(rutUsuarioActual) : '',
        }));
        this.syncCredentialsWithRut(rutUsuarioActual);
      }
    });

    effect(() => {
      const region = this.tutorForm.region().value();
      const comunaActual = this.tutorForm.comuna().value();
      const regionesComunasDisponibles = this.regionesComunas();
      const comunasDisponibles = this.comunas();

      if (!regionesComunasDisponibles.length) {
        return;
      }

      const regionCoincidente = regionesComunasDisponibles.find(
        (item) => this.normalizeText(item.region) === this.normalizeText(region),
      );

      if (region && !regionCoincidente) {
        return;
      }

      const comunaCoincidente = comunaActual
        ? this.findMatchingComuna(comunaActual, comunasDisponibles)
        : undefined;

      if (comunaActual && comunaCoincidente && comunaCoincidente.descripcion !== comunaActual) {
        this.tutorForm.comuna().value.set(comunaCoincidente.descripcion);
        return;
      }

      if (region && comunaActual && !comunaCoincidente) {
        this.tutorForm.comuna().value.set('');
      }
    });
  }

  private normalizeTutorFormulario(tutor?: ITutor): ITutorFormulario {
    return {
      _id: tutor?._id,
      usuario: tutor?.rutUsuario ? cleanRut(tutor.rutUsuario) : (tutor?.usuario ?? ''),
      contrasena: '',
      confirmarContrasena: '',
      rutUsuario: tutor?.rutUsuario ?? '',
      nombres: tutor?.nombres ?? '',
      apellidoPaterno: tutor?.apellidoPaterno ?? '',
      apellidoMaterno: tutor?.apellidoMaterno ?? '',
      email: tutor?.email ?? '',
      telefono: tutor?.telefono ?? '',
      direccion: tutor?.direccion ?? '',
      region: tutor?.region ?? '',
      comuna: tutor?.comuna ?? '',
      tipoUsuario: 'Tutor',
      estadoUsuario: tutor?.estadoUsuario ?? 'Activo',
    };
  }

  private normalizeText(value?: string | null): string {
    return (value ?? '').trim().toLocaleLowerCase('es');
  }

  private findMatchingComuna(
    comunaActual: string,
    comunasDisponibles: Array<{ sigla: string; descripcion: string }>,
  ): { sigla: string; descripcion: string } | undefined {
    const comunaNormalizada = this.normalizeText(comunaActual);
    return comunasDisponibles.find(
      (item) =>
        this.normalizeText(item.descripcion) === comunaNormalizada ||
        this.normalizeText(item.sigla) === comunaNormalizada,
    );
  }

  formatRutField(): void {
    const rutField = this.tutorForm.rutUsuario();
    const currentRut = rutField.value()?.trim() ?? '';
    const formattedRut = currentRut ? formatRut(currentRut, RutFormat.DOTS_DASH) : '';
    if (formattedRut !== currentRut) {
      rutField.value.set(formattedRut);
    }

    this.syncCredentialsWithRut(formattedRut);
  }

  syncRutCredentialsOnInput(): void {
    const rutActual = this.tutorForm.rutUsuario().value() ?? '';
    this.syncCredentialsWithRut(rutActual);
  }

  private syncCredentialsWithRut(rut: string): void {
    const rutLimpio = cleanRut(rut ?? '');
    this.tutorModel.update((model) => ({
      ...model,
      usuario: rutLimpio,
      contrasena: this.modo === 'agregar' ? rutLimpio : model.contrasena,
      confirmarContrasena: this.modo === 'agregar' ? rutLimpio : model.confirmarContrasena,
    }));
  }

  async grabaTutor(event?: Event): Promise<void> {
    event?.preventDefault();

    if (!this.tutorForm().valid()) {
      return;
    }

    const tutor = this.tutorModel();
    let contrasenaEnvio = tutor.contrasena ? tutor.contrasena.trim() : '';

    if (this.modo === 'agregar') {
      contrasenaEnvio = cleanRut(tutor.rutUsuario || '');
    }

    const usuarioLogueadoId = this.data()?.usuarioLogueado?._id ?? '';
    const payload: ITutor = {
      ...tutor,
      contrasena: contrasenaEnvio || undefined,
      empresa: this.data()?.empresa,
      estado: 'Activo',
      tipoUsuario: 'Tutor',
    };

    delete (payload as Partial<ITutor> & { confirmarContrasena?: string }).confirmarContrasena;

    if (this.modo === 'agregar') {
      payload.usuarioCrea_id = usuarioLogueadoId;
    }

    if (this.modo === 'editar') {
      if (!payload.contrasena) {
        delete payload.contrasena;
      }
      payload.usuarioModifica_id = usuarioLogueadoId;
    }

    this.error.set(null);
    this.success.set(null);

    this.tutoresService.agregarModificarTutor(payload).subscribe({
      next: async (res) => {
        this.formCompleted.emit(res || payload);
        await this.notificacion.confirmacion('Tutor', 'Guardado exitosamente');
      },
      error: (err: unknown) => {
        const message = err instanceof Error ? err.message : 'Error desconocido';
        this.error.set(message);
        this.success.set(null);
      },
    });
  }

  cancelar() {
    this.cancelarForm.emit();
  }
}
