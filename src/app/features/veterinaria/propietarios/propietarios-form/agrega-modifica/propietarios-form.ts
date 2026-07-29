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
import { IPropietarioFormulario } from '@features/veterinaria/propietarios/propietarioInterfaceForms';
import { IPropietario } from '@features/veterinaria/propietarios/propietariosInterface';
import { PropietariosService } from '@features/veterinaria/propietarios/propietarios.service';

@Component({
  selector: 'app-propietarios-form',
  standalone: true,
  templateUrl: './propietarios-form.html',
  styleUrls: ['./propietarios-form.scss'],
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
export class PropietariosForm {
  formCompleted = new EventEmitter<IPropietario>();
  cancelarForm = new EventEmitter<void>();

  readonly data = input<{
    modo: 'agregar' | 'editar';
    propietario?: IPropietario;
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
  private readonly propietariosService = inject(PropietariosService);

  readonly regionesComunas = toSignal(this.propietariosService.obtenerRegionesComunas(), {
    initialValue: [],
  });

  readonly regiones = computed(() =>
    Array.from(new Set(this.regionesComunas().map((item) => item.region))).sort((a, b) =>
      a.localeCompare(b, 'es', { sensitivity: 'base' }),
    ),
  );

  readonly comunas = computed(() => {
    const regionSeleccionada = this.propietarioForm.region().value();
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

  readonly propietarioModel = signal<IPropietarioFormulario>({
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
    tipoUsuario: 'Propietario',
    estadoUsuario: 'Activo',
  });

  readonly propietarioForm = form(this.propietarioModel, (schema) => {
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

      const rutLimpio = cleanRut(this.propietarioForm.rutUsuario().value() ?? '');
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
      const passwordValue = (this.propietarioForm.contrasena().value() ?? '').trim();

      if (this.modo === 'editar' && !passwordValue) {
        return [];
      }

      if (this.modo === 'agregar') {
        const rutLimpio = cleanRut(this.propietarioForm.rutUsuario().value() ?? '');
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

  readonly isFormInvalid = computed(() => !this.propietarioForm().valid());

  constructor() {
    effect(() => {
      const data = this.data();
      if (!data) {
        return;
      }

      this.modo = data.modo ?? 'agregar';
      if (this.modo === 'editar' && data.propietario) {
        this.propietarioModel.set(this.normalizePropietarioFormulario(data.propietario));
      } else {
        const rutUsuarioActual = this.propietarioForm.rutUsuario().value();
        this.propietarioModel.update((model) => ({
          ...model,
          usuario: rutUsuarioActual ? cleanRut(rutUsuarioActual) : '',
        }));
        this.syncCredentialsWithRut(rutUsuarioActual);
      }
    });

    effect(() => {
      const region = this.propietarioForm.region().value();
      const comunaActual = this.propietarioForm.comuna().value();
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
        this.propietarioForm.comuna().value.set(comunaCoincidente.descripcion);
        return;
      }

      if (region && comunaActual && !comunaCoincidente) {
        this.propietarioForm.comuna().value.set('');
      }
    });
  }

  private normalizePropietarioFormulario(propietario?: IPropietario): IPropietarioFormulario {
    return {
      _id: propietario?._id,
      usuario: propietario?.rutUsuario
        ? cleanRut(propietario.rutUsuario)
        : (propietario?.usuario ?? ''),
      contrasena: '',
      confirmarContrasena: '',
      rutUsuario: propietario?.rutUsuario ?? '',
      nombres: propietario?.nombres ?? '',
      apellidoPaterno: propietario?.apellidoPaterno ?? '',
      apellidoMaterno: propietario?.apellidoMaterno ?? '',
      email: propietario?.email ?? '',
      telefono: propietario?.telefono ?? '',
      direccion: propietario?.direccion ?? '',
      region: propietario?.region ?? '',
      comuna: propietario?.comuna ?? '',
      tipoUsuario: 'Propietario',
      estadoUsuario: propietario?.estadoUsuario ?? 'Activo',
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
    const rutField = this.propietarioForm.rutUsuario();
    const currentRut = rutField.value()?.trim() ?? '';
    const formattedRut = currentRut ? formatRut(currentRut, RutFormat.DOTS_DASH) : '';
    if (formattedRut !== currentRut) {
      rutField.value.set(formattedRut);
    }

    this.syncCredentialsWithRut(formattedRut);
  }

  syncRutCredentialsOnInput(): void {
    const rutActual = this.propietarioForm.rutUsuario().value() ?? '';
    this.syncCredentialsWithRut(rutActual);
  }

  private syncCredentialsWithRut(rut: string): void {
    const rutLimpio = cleanRut(rut ?? '');
    this.propietarioModel.update((model) => ({
      ...model,
      usuario: rutLimpio,
      contrasena: this.modo === 'agregar' ? rutLimpio : model.contrasena,
      confirmarContrasena: this.modo === 'agregar' ? rutLimpio : model.confirmarContrasena,
    }));
  }

  async grabaPropietario(event?: Event): Promise<void> {
    event?.preventDefault();

    if (!this.propietarioForm().valid()) {
      return;
    }

    const propietario = this.propietarioModel();
    let contrasenaEnvio = propietario.contrasena ? propietario.contrasena.trim() : '';

    if (this.modo === 'agregar') {
      contrasenaEnvio = cleanRut(propietario.rutUsuario || '');
    }

    const usuarioLogueadoId = this.data()?.usuarioLogueado?._id ?? '';
    const payload: IPropietario = {
      ...propietario,
      contrasena: contrasenaEnvio || undefined,
      empresa: this.data()?.empresa,
      estado: 'Activo',
      tipoUsuario: 'Propietario',
    };

    delete (payload as Partial<IPropietario> & { confirmarContrasena?: string })
      .confirmarContrasena;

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

    this.propietariosService.agregarModificarPropietario(payload).subscribe({
      next: async (res) => {
        this.formCompleted.emit(res || payload);
        await this.notificacion.confirmacion('Propietario', 'Guardado exitosamente');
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
