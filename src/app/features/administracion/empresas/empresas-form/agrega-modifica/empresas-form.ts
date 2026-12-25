import { A11yModule } from '@angular/cdk/a11y';
import { Component, EventEmitter, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { FormField, email, form, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { cleanRut, formatRut, RutFormat, validateRut } from '@app/shared/utiles/rut';
import { emailCompletoValidator } from '@app/shared/utiles/validacionesGlobales';
import { IEmpresaFormulario } from '@features/administracion/empresas/empresaInterfaceForms';
import {
  EmpresaDatosGlobales,
  Empresa,
  EstadoTablasEmpresa,
  MedioPagoEmpresa,
  TablaClonableEmpresa,
} from '@features/administracion/empresas/empresasInterface';
import { EmpresasService } from '@features/administracion/empresas/empresas.service';

@Component({
  selector: 'app-empresas-form',
  standalone: true,
  templateUrl: './empresas-form.html',
  styleUrls: ['./empresas-form.scss'],
  imports: [
    A11yModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatSelectModule,
    MatOptionModule,
    FormsModule,
    FormField,
  ],
  outputs: ['formCompleted', 'cancelarForm', 'avanzarPermisos'],
})
export class EmpresasForm {
  formCompleted = new EventEmitter<Empresa>();
  cancelarForm = new EventEmitter<void>();
  avanzarPermisos = new EventEmitter<void>();

  readonly data = input<{
    modo: 'agregar' | 'editar';
    empresa?: Empresa;
  }>();

  readonly notificacion = inject(NotificacioAlertnService);
  private readonly empresasService = inject(EmpresasService);
  private readonly storage = inject(StorageService);
  readonly regionesComunas = toSignal(this.empresasService.obtenerRegionesComunas(), {
    initialValue: [],
  });
  readonly empresaOrigenNombre = computed(
    () =>
      this.storage.get<loginInterface>('sesion-lavet')?.user?.empresa?.nombreFantasia?.trim() ?? '',
  );

  readonly regiones = computed(() =>
    Array.from(new Set(this.regionesComunas().map((item) => item.region))).sort((a, b) =>
      a.localeCompare(b, 'es', { sensitivity: 'base' }),
    ),
  );

  readonly comunas = computed(() => {
    const regionSeleccionada = this.empresaForm.region().value();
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
  modo: 'agregar' | 'editar' = 'agregar';
  private empresaEstadoCargadoId: string | null = null;

  readonly opcionesTablasClonables: ReadonlyArray<{
    key: TablaClonableEmpresa;
    label: string;
  }> = [
    { key: 'categorias', label: 'Categorías' },
    { key: 'examenes', label: 'Exámenes' },
    { key: 'especies', label: 'Especies' },
    { key: 'razas', label: 'Razas' },
    { key: 'rolesVeterinario', label: 'Roles veterinarios' },
    { key: 'tiposVeterinario', label: 'Tipos veterinarios' },
    { key: 'medicamentos', label: 'Medicamentos' },
    { key: 'procedimientos', label: 'Procedimientos' },
    { key: 'tiposAtencion', label: 'Tipo atención' },
    { key: 'tiposCatalogoClinico', label: 'Tipo catálogo clínico' },
    { key: 'catalogosClinicos', label: 'Catálogo clínico' },
    { key: 'cargosAdicionales', label: 'Cargos adicionales' },
    { key: 'vacunas', label: 'Vacunas' },
    { key: 'esquemasVacunas', label: 'Esquema vacunas' },
  ];
  readonly mediosPagoDisponibles: ReadonlyArray<{
    value: MedioPagoEmpresa;
    label: string;
  }> = [
    { value: 'efectivo', label: 'Efectivo' },
    { value: 'debito', label: 'Débito' },
    { value: 'credito', label: 'Crédito' },
    { value: 'transferencia', label: 'Transferencia' },
  ];

  readonly estadoTablasEmpresa = signal<Partial<EstadoTablasEmpresa>>({});
  readonly tablasSeleccionadas = signal<Partial<Record<TablaClonableEmpresa, boolean>>>({});
  readonly cargandoEstadoTablas = signal(false);

  readonly empresaModel = signal<IEmpresaFormulario>({
    rutEmpresa: '',
    razonSocial: '',
    nombreFantasia: '',
    direccion: '',
    region: '',
    comuna: '',
    telefono: '',
    emailEmpresa: '',
    contacto: {
      nombreContacto: '',
      emailContacto: '',
      telefonoContacto: '',
    },
    tipoEmpresa: 'Laboratorio',
    DatosGlobales: {
      ivaPorcentaje: 19,
      MedioPago: ['efectivo', 'debito', 'credito', 'transferencia'],
      Bancos: [],
    },
    copiarDatosOrigen: false,
    MenuItem: [],
    estadoEmpresa: 'Activo',
  });

  readonly empresaForm = form(this.empresaModel, (schema) => {
    required(schema.rutEmpresa, { message: 'RUT empresa es requerido' });
    validate(schema.rutEmpresa, (field) => {
      const value = field.value();
      if (!value) {
        return [];
      }

      return validateRut(cleanRut(value)) ? [] : [{ kind: 'rut', message: 'RUT no es válido' }];
    });
    required(schema.razonSocial, { message: 'Razón social es requerida' });
    required(schema.nombreFantasia, { message: 'Nombre fantasía es requerido' });
    required(schema.direccion, { message: 'Dirección es requerida' });
    required(schema.region, { message: 'Región es requerida' });
    required(schema.comuna, { message: 'Comuna es requerida' });
    required(schema.telefono, { message: 'Teléfono es requerido' });
    required(schema.emailEmpresa, { message: 'Email empresa es requerido' });
    email(schema.emailEmpresa, { message: 'Email empresa no es válido' });
    validate(schema.emailEmpresa, (field) => emailCompletoValidator(field.value() ?? ''));
    required(schema.contacto.nombreContacto, { message: 'Nombre contacto es requerido' });
    required(schema.contacto.emailContacto, { message: 'Email contacto es requerido' });
    email(schema.contacto.emailContacto, { message: 'Email contacto no es válido' });
    validate(schema.contacto.emailContacto, (field) => emailCompletoValidator(field.value() ?? ''));
    required(schema.contacto.telefonoContacto, { message: 'Teléfono contacto es requerido' });
    required(schema.tipoEmpresa, { message: 'Tipo empresa es requerido' });
    required(schema.estadoEmpresa, { message: 'Estado empresa es requerido' });
  });

  readonly isFormInvalid = computed(() => !this.empresaForm().valid());

  constructor() {
    effect(() => {
      const data = this.data();
      if (!data) {
        return;
      }

      this.modo = data.modo ?? 'agregar';
      if (this.modo === 'editar' && data.empresa) {
        this.empresaModel.set(this.normalizeEmpresaFormulario(data.empresa));
        if (data.empresa._id && this.empresaEstadoCargadoId !== data.empresa._id) {
          this.empresaEstadoCargadoId = data.empresa._id;
          this.cargarEstadoTablasEmpresa(data.empresa._id);
        }
      } else {
        this.empresaEstadoCargadoId = null;
        this.estadoTablasEmpresa.set({});
        this.tablasSeleccionadas.set({});
      }
    });

    effect(() => {
      const region = this.empresaForm.region().value();
      const comunaActual = this.empresaForm.comuna().value();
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
        this.empresaForm.comuna().value.set(comunaCoincidente.descripcion);
        return;
      }

      if (region && comunaActual && !comunaCoincidente) {
        this.empresaForm.comuna().value.set('');
      }
    });
  }

  private normalizeEmpresaFormulario(empresa?: Empresa): IEmpresaFormulario {
    return {
      _id: empresa?._id,
      rutEmpresa: empresa?.rutEmpresa ?? '',
      razonSocial: empresa?.razonSocial ?? '',
      nombreFantasia: empresa?.nombreFantasia ?? '',
      direccion: empresa?.direccion ?? '',
      region: empresa?.region ?? '',
      comuna: empresa?.comuna ?? '',
      telefono: empresa?.telefono ?? '',
      emailEmpresa: empresa?.emailEmpresa ?? '',
      contacto: {
        nombreContacto: empresa?.contacto?.nombreContacto ?? '',
        emailContacto: empresa?.contacto?.emailContacto ?? '',
        telefonoContacto: empresa?.contacto?.telefonoContacto ?? '',
      },
      tipoEmpresa: empresa?.tipoEmpresa ?? 'Laboratorio',
      DatosGlobales: this.normalizeDatosGlobales(empresa?.DatosGlobales),
      copiarDatosOrigen: false,
      MenuItem: empresa?.MenuItem ?? [],
      estadoEmpresa: empresa?.estadoEmpresa ?? 'Activo',
    };
  }

  private normalizeDatosGlobales(datos?: EmpresaDatosGlobales): EmpresaDatosGlobales {
    const ivaPorcentaje = Number(datos?.ivaPorcentaje);
    const medios: MedioPagoEmpresa[] = Array.isArray(datos?.MedioPago) && datos?.MedioPago.length
      ? datos.MedioPago
      : ['efectivo', 'debito', 'credito', 'transferencia'];
    const bancos = Array.isArray(datos?.Bancos)
      ? datos.Bancos.map((banco) => banco.trim()).filter(Boolean)
      : [];

    return {
      ...datos,
      ivaPorcentaje: Number.isFinite(ivaPorcentaje) ? ivaPorcentaje : 19,
      MedioPago: Array.from(new Set<MedioPagoEmpresa>(medios)),
      Bancos: bancos,
    };
  }

  get bancosTexto(): string {
    return (this.empresaModel().DatosGlobales?.Bancos ?? []).join('\n');
  }

  set bancosTexto(value: string) {
    const bancos = value
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);

    this.empresaModel.update((prev) => ({
      ...prev,
      DatosGlobales: {
        ...this.normalizeDatosGlobales(prev.DatosGlobales),
        Bancos: Array.from(new Set(bancos)),
      },
    }));
  }

  setIvaPorcentaje(value: unknown): void {
    const parsed = Number(value);
    const ivaPorcentaje = Number.isFinite(parsed) ? Math.min(100, Math.max(0, parsed)) : 0;
    this.empresaModel.update((prev) => ({
      ...prev,
      DatosGlobales: {
        ...this.normalizeDatosGlobales(prev.DatosGlobales),
        ivaPorcentaje,
      },
    }));
  }

  esMedioPagoSeleccionado(medio: MedioPagoEmpresa): boolean {
    return !!this.empresaModel().DatosGlobales?.MedioPago?.includes(medio);
  }

  toggleMedioPago(medio: MedioPagoEmpresa, checked: boolean): void {
    const actuales = new Set(this.empresaModel().DatosGlobales?.MedioPago ?? []);
    if (checked) {
      actuales.add(medio);
    } else {
      actuales.delete(medio);
    }

    this.empresaModel.update((prev) => ({
      ...prev,
      DatosGlobales: {
        ...this.normalizeDatosGlobales(prev.DatosGlobales),
        MedioPago: Array.from(actuales),
      },
    }));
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
    const rutField = this.empresaForm.rutEmpresa();
    const currentRut = rutField.value()?.trim() ?? '';
    const formattedRut = currentRut ? formatRut(currentRut, RutFormat.DOTS_DASH) : '';
    if (formattedRut !== currentRut) {
      rutField.value.set(formattedRut);
    }
  }

  tieneDatosTabla(tabla: TablaClonableEmpresa): boolean {
    return !!this.estadoTablasEmpresa()[tabla];
  }

  esTablaMarcada(tabla: TablaClonableEmpresa): boolean {
    return this.tieneDatosTabla(tabla) || !!this.tablasSeleccionadas()[tabla];
  }

  onToggleTablaClonable(tabla: TablaClonableEmpresa, checked: boolean): void {
    if (this.tieneDatosTabla(tabla)) {
      return;
    }

    this.tablasSeleccionadas.update((prev) => {
      const next = { ...prev, [tabla]: checked };

      if (tabla === 'examenes' && checked && !this.tieneDatosTabla('categorias')) {
        next.categorias = true;
      }
      if (tabla === 'categorias' && !checked) {
        next.examenes = false;
      }
      if (
        tabla === 'catalogosClinicos' &&
        checked &&
        !this.tieneDatosTabla('tiposCatalogoClinico')
      ) {
        next.tiposCatalogoClinico = true;
      }
      if (tabla === 'tiposCatalogoClinico' && !checked) {
        next.catalogosClinicos = false;
      }

      return next;
    });
  }

  private cargarEstadoTablasEmpresa(empresaId: string): void {
    this.cargandoEstadoTablas.set(true);
    this.tablasSeleccionadas.set({});

    this.empresasService.obtenerEstadoTablasEmpresa(empresaId).subscribe({
      next: (estado) => {
        this.estadoTablasEmpresa.set(estado ?? {});
        this.cargandoEstadoTablas.set(false);
      },
      error: () => {
        this.estadoTablasEmpresa.set({});
        this.cargandoEstadoTablas.set(false);
      },
    });
  }

  async grabaEmpresa(event?: Event): Promise<void> {
    event?.preventDefault();

    if (!this.empresaForm().valid()) {
      return;
    }

    const empresa = this.empresaModel();
    const tipoEmpresaOriginal = this.data()?.empresa?.tipoEmpresa;
    const tablasACopiar =
      this.modo === 'editar'
        ? this.opcionesTablasClonables
            .map((item) => item.key)
            .filter((key) => !this.tieneDatosTabla(key) && !!this.tablasSeleccionadas()[key])
        : undefined;
    const payload: Empresa = {
      ...empresa,
      copiarDatosOrigen: this.modo === 'agregar' ? !!empresa.copiarDatosOrigen : undefined,
      tablasACopiar: tablasACopiar?.length ? tablasACopiar : undefined,
      MenuItem:
        this.modo === 'editar' && tipoEmpresaOriginal && tipoEmpresaOriginal !== empresa.tipoEmpresa
          ? []
          : (this.data()?.empresa?.MenuItem ?? empresa.MenuItem),
    };

    this.error.set(null);

    this.empresasService.agregarModificarEmpresa(payload).subscribe({
      next: async (res) => {
        if (this.modo === 'editar' && payload._id && tablasACopiar?.length) {
          this.cargarEstadoTablasEmpresa(payload._id);
        }
        this.formCompleted.emit(res || payload);
        await this.notificacion.confirmacion('Empresa', 'Guardada exitosamente');
        this.avanzarPermisos.emit();
      },
      error: (err: unknown) => {
        const message = err instanceof Error ? err.message : 'Error desconocido';
        this.error.set(message);
      },
    });
  }

  cancelar() {
    this.cancelarForm.emit();
  }
}
