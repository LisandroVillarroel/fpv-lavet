import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { FormField, form, validate } from '@angular/forms/signals';
import { finalize, take } from 'rxjs';

import { AuthTokenService } from '@core/services/auth-token.service';
import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { Empresa } from '@features/administracion/empresas/empresasInterface';
import { EmpresasService } from '@features/administracion/empresas/empresas.service';
import { IUsuario } from '@shared/interfaces/usuario.interface';

type ProfileUser = IUsuario & {
  veterinaria?: {
    rolVeterinario?: string;
  };
};

@Component({
  selector: 'app-datos-empresa',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    FormField,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
  ],
  templateUrl: './datos-empresa.html',
  styleUrl: './datos-empresa.scss',
})
export class DatosEmpresa {
  readonly #authToken = inject(AuthTokenService);
  readonly #empresasService = inject(EmpresasService);
  readonly #notificacion = inject(NotificacioAlertnService);

  readonly session = this.#authToken.session;
  readonly currentUser = signal<ProfileUser | null>(this.session()?.user as ProfileUser | null);
  readonly empresa = signal<Empresa | null>(null);
  readonly isSavingEmpresa = signal(false);
  readonly errorEmpresaMessage = signal('');
  readonly successEmpresaMessage = signal('');

  private loadedEmpresaId = '';
  private pendingEmpresaId = '';

  readonly mediosPagoDisponibles: Array<{
    value: 'efectivo' | 'debito' | 'credito' | 'transferencia';
    label: string;
  }> = [
    { value: 'efectivo', label: 'Efectivo' },
    { value: 'debito', label: 'Débito' },
    { value: 'credito', label: 'Crédito' },
    { value: 'transferencia', label: 'Transferencia' },
  ];

  readonly empresaConfigModel = signal<{
    ivaPorcentaje: number;
    medioPago: Array<'efectivo' | 'debito' | 'credito' | 'transferencia'>;
    bancos: string[];
  }>({
    ivaPorcentaje: 19,
    medioPago: [],
    bancos: [],
  });
  readonly bancoNuevo = signal('');

  readonly empresaConfigForm = form(this.empresaConfigModel, (schema) => {
    validate(schema.ivaPorcentaje, (field) => {
      const value = Number(field.value());
      if (!Number.isFinite(value)) {
        return [{ kind: 'required', message: '% IVA es requerido' }];
      }

      if (value < 0 || value > 100) {
        return [{ kind: 'range', message: '% IVA debe estar entre 0 y 100' }];
      }

      return [];
    });
  });

  readonly isEmpresaConfigInvalid = computed(() => !this.empresaConfigForm().valid());
  readonly empresaNombre = computed(
    () => this.empresa()?.nombreFantasia || this.empresa()?.razonSocial || 'Sin empresa asociada',
  );
  readonly puedeEditarDatosEmpresa = computed(() => {
    const user = this.currentUser();
    const rol = this.normalizeText(user?.veterinaria?.rolVeterinario);
    return user?.tipoUsuario === 'Veterinaria' && rol.includes('administrador');
  });
  readonly bancosTextoLectura = computed(() => {
    const bancos = this.empresaConfigModel().bancos;
    return bancos.length ? bancos.join(', ') : 'Sin bancos configurados';
  });
  readonly mediosPagoTextoLectura = computed(() => {
    const medios = this.empresaConfigModel().medioPago;
    if (!medios.length) {
      return 'Sin medios de pago configurados';
    }

    return medios
      .map((item) => this.mediosPagoDisponibles.find((medio) => medio.value === item)?.label ?? item)
      .join(', ');
  });

  constructor() {
    effect(() => {
      this.currentUser.set(this.session()?.user as ProfileUser | null);
      this.loadEmpresa(this.resolveEmpresaId(this.currentUser()));
    });
  }

  submitEmpresaConfig(event?: Event): void {
    event?.preventDefault();
    this.errorEmpresaMessage.set('');
    this.successEmpresaMessage.set('');

    if (!this.puedeEditarDatosEmpresa()) {
      this.errorEmpresaMessage.set(
        'No tienes permisos para modificar la configuración de empresa.',
      );
      return;
    }

    if (!this.empresaConfigForm().valid()) {
      return;
    }

    const empresaActual = this.empresa();
    if (!empresaActual?._id) {
      this.errorEmpresaMessage.set('No se pudo identificar la empresa.');
      return;
    }

    const ivaPorcentaje = Number(this.empresaConfigModel().ivaPorcentaje);
    const medioPago = this.empresaConfigModel().medioPago;
    const bancos = this.empresaConfigModel().bancos;

    const payload: Empresa = {
      ...empresaActual,
      DatosGlobales: {
        ...(empresaActual.DatosGlobales ?? {}),
        ivaPorcentaje,
        MedioPago: Array.from(new Set(medioPago)),
        Bancos: Array.from(new Set(bancos)),
      },
    };

    this.isSavingEmpresa.set(true);
    this.#empresasService
      .modificarEmpresa(empresaActual._id, payload)
      .pipe(finalize(() => this.isSavingEmpresa.set(false)))
      .subscribe({
        next: async (empresaActualizada) => {
          this.empresa.set(empresaActualizada);
          this.sincronizarEmpresaConfigModel(empresaActualizada);
          this.bancoNuevo.set('');
          await this.#notificacion.confirmacion('Empresa', 'Configuración guardada exitosamente');
          this.successEmpresaMessage.set('Configuración de empresa actualizada correctamente');
        },
        error: (error) => {
          this.errorEmpresaMessage.set(
            error?.error?.mensaje || 'Ocurrió un error al guardar la configuración de empresa',
          );
        },
      });
  }

  setBancoNuevo(value: string): void {
    this.bancoNuevo.set(value);
  }

  agregarBanco(): void {
    if (!this.puedeEditarDatosEmpresa()) {
      return;
    }

    const bancoNormalizado = this.normalizarBanco(this.bancoNuevo());
    if (!bancoNormalizado) {
      return;
    }

    const bancosActuales = this.empresaConfigModel().bancos;
    const existe = bancosActuales.some(
      (item) => this.normalizarTextoComparacion(item) === this.normalizarTextoComparacion(bancoNormalizado),
    );
    if (existe) {
      this.bancoNuevo.set('');
      return;
    }

    this.empresaConfigModel.update((prev) => ({
      ...prev,
      bancos: [...prev.bancos, bancoNormalizado],
    }));
    this.bancoNuevo.set('');
  }

  eliminarBanco(index: number): void {
    if (!this.puedeEditarDatosEmpresa()) {
      return;
    }

    this.empresaConfigModel.update((prev) => ({
      ...prev,
      bancos: prev.bancos.filter((_, idx) => idx !== index),
    }));
  }

  private resolveEmpresaId(user?: ProfileUser | null): string {
    const empresa = user?.empresa as
      | ({ empresaId?: string; _id?: string } & Record<string, unknown>)
      | undefined;
    return String(empresa?.empresaId ?? empresa?._id ?? '').trim();
  }

  private normalizeText(value?: string | null): string {
    return (value ?? '').trim().toLocaleLowerCase('es');
  }

  private loadEmpresa(empresaId: string): void {
    const empresaIdNormalizado = empresaId.trim();

    if (
      !empresaIdNormalizado ||
      empresaIdNormalizado === this.loadedEmpresaId ||
      empresaIdNormalizado === this.pendingEmpresaId
    ) {
      return;
    }

    this.pendingEmpresaId = empresaIdNormalizado;

    this.#empresasService
      .obtenerEmpresaPorId(empresaIdNormalizado)
      .pipe(take(1))
      .subscribe({
        next: (empresa) => {
          this.pendingEmpresaId = '';
          this.loadedEmpresaId = empresaIdNormalizado;
          this.empresa.set(empresa);
          this.sincronizarEmpresaConfigModel(empresa);
        },
        error: () => {
          this.pendingEmpresaId = '';
          this.empresa.set(null);
          this.sincronizarEmpresaConfigModel(null);
        },
      });
  }

  private sincronizarEmpresaConfigModel(empresa: Empresa | null): void {
    const datosGlobales = empresa?.DatosGlobales;
    const medioPago = (datosGlobales?.MedioPago ?? []).filter((item) =>
      this.mediosPagoDisponibles.some((medio) => medio.value === item),
    );
    const bancos = Array.from(
      new Set((datosGlobales?.Bancos ?? []).map((item) => this.normalizarBanco(item)).filter(Boolean)),
    );

    this.empresaConfigModel.set({
      ivaPorcentaje: Number(datosGlobales?.ivaPorcentaje ?? 19),
      medioPago,
      bancos,
    });
  }

  private normalizarBanco(value: string): string {
    return value.trim().replace(/\s+/g, ' ');
  }

  private normalizarTextoComparacion(value: string): string {
    return value
      .trim()
      .toLocaleLowerCase('es')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }
}
