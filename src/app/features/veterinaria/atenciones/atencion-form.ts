import { Component, computed, effect, inject, signal, ChangeDetectorRef } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { form, required, FormField } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule, MatDatepicker } from '@angular/material/datepicker';
import {
  MatNativeDateModule,
  MAT_DATE_FORMATS,
  DateAdapter,
  NativeDateAdapter,
} from '@angular/material/core';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { ICatalogoClinico } from '@features/mantenedores/catalogo-clinico/catalogo-clinico.interface';
import { CatalogoClinicoService } from '@features/mantenedores/catalogo-clinico/catalogo-clinico.service';
import { TipoCatalogoClinicoService } from '@features/mantenedores/tipos-catalogo-clinico/tipo-catalogo-clinico.service';
import { ITipoCatalogoClinico } from '@features/mantenedores/tipos-catalogo-clinico/tipo-catalogo-clinico.interface';
import { IMedicamento } from '@features/mantenedores/medicamentos/medicamento.interface';
import { MedicamentosService } from '@features/mantenedores/medicamentos/medicamentos.service';
import { IProcedimiento } from '@features/mantenedores/procedimientos/procedimiento.interface';
import { ProcedimientosService } from '@features/mantenedores/procedimientos/procedimientos.service';
import { ITipoCobro } from '@features/mantenedores/tipos-cobro/tipo-cobro.interface';
import { TiposCobroService } from '@features/mantenedores/tipos-cobro/tipos-cobro.service';
import { IVacuna } from '@features/mantenedores/vacunas/vacuna.interface';
import { VacunasService } from '@features/mantenedores/vacunas/vacunas.service';
import { IEsquemaVacuna } from '@features/mantenedores/esquema-vacunas/esquema-vacuna.interface';
import { EsquemaVacunasService } from '@features/mantenedores/esquema-vacunas/esquema-vacunas.service';
import { ITipoAtencion } from '@features/mantenedores/tipos-atencion/tipo-atencion.interface';
import { TiposAtencionService } from '@features/mantenedores/tipos-atencion/tipos-atencion.service';
import { FichasService } from '@features/veterinaria/fichas/fichas.service';
import { IFicha } from '@features/veterinaria/fichas/ficha.interface';
import { ExamenesService } from '@features/mantenedores/examenes/examenes.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import {
  IAtencion,
  ICobroAplicado,
  IExamenAplicado,
  IInsumoUtilizado,
  IProcedimientoAplicado,
  IRecetaAplicada,
  IVacunaAplicada,
} from './atencion.interface';
import { AtencionesService } from './atenciones.service';

@Component({
  selector: 'app-atencion-form',
  standalone: true,
  templateUrl: './atencion-form.html',
  styleUrls: ['./atencion-form.scss'],
  imports: [
    MatDialogModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatSelectModule,
    MatTooltipModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    FormsModule,
    FormField,
    TituloComponentePopup,
  ],
  providers: [
    {
      provide: DateAdapter,
      useClass: NativeDateAdapter,
    },
    {
      provide: MAT_DATE_FORMATS,
      useValue: {
        parse: {
          dateInput: 'dd/MM/yyyy',
        },
        display: {
          dateInput: 'dd/MM/yyyy',
          monthYearLabel: 'MMM yyyy',
          dateA11yLabel: 'LL',
          monthYearA11yLabel: 'MMMM yyyy',
        },
      },
    },
  ],
})
export default class AtencionForm {
  readonly dialogData = inject(MAT_DIALOG_DATA);
  readonly data = computed(() => this.dialogData || {});
  private readonly dialogRef = inject(MatDialogRef<AtencionForm>);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly atencionesService = inject(AtencionesService);
  private readonly fichasService = inject(FichasService);
  private readonly examenesService = inject(ExamenesService);
  private readonly catalogoClinicoService = inject(CatalogoClinicoService);
  private readonly tipoCatalogoService = inject(TipoCatalogoClinicoService);
  private readonly medicamentosService = inject(MedicamentosService);
  private readonly procedimientosService = inject(ProcedimientosService);
  private readonly tiposCobroService = inject(TiposCobroService);
  private readonly vacunasService = inject(VacunasService);
  private readonly esquemaVacunasService = inject(EsquemaVacunasService);
  private readonly tiposAtencionService = inject(TiposAtencionService);
  private readonly storage = inject(StorageService);

  readonly empresaId = computed(() => this.data()?.empresaId || '');
  readonly fichas = toSignal(this.fichasService.obtenerPorEmpresa(this.empresaId()), {
    initialValue: [] as IFicha[],
  });
  readonly procedimientosCatalogo = toSignal(this.procedimientosService.getAll(this.empresaId()), {
    initialValue: [] as IProcedimiento[],
  });
  readonly medicamentosCatalogo = toSignal(this.medicamentosService.getAll(this.empresaId()), {
    initialValue: [] as IMedicamento[],
  });
  readonly tiposCobroCatalogo = toSignal(this.tiposCobroService.getAll(this.empresaId()), {
    initialValue: [] as ITipoCobro[],
  });
  readonly vacunasCatalogo = toSignal(this.vacunasService.getAll(this.empresaId()), {
    initialValue: [] as IVacuna[],
  });
  readonly esquemaVacunasCatalogo = toSignal(this.esquemaVacunasService.getAll(this.empresaId()), {
    initialValue: [] as IEsquemaVacuna[],
  });
  readonly tiposAtencionCatalogo = toSignal(this.tiposAtencionService.getAll(this.empresaId()), {
    initialValue: [] as ITipoAtencion[],
  });
  readonly tiposCatalogo = toSignal(this.tipoCatalogoService.getAll(this.empresaId()), {
    initialValue: [] as ITipoCatalogoClinico[],
  });
  readonly catalogoClinico = toSignal(this.catalogoClinicoService.getAll(this.empresaId()), {
    initialValue: [] as ICatalogoClinico[],
  });
  private tipoId(codigo: string): string {
    return this.tiposCatalogo().find((tipo) => tipo.codigo === codigo)?._id || '';
  }
  readonly motivosCatalogo = computed(() =>
    this.catalogoClinico().filter(
      (item) => item.tipoCatalogoClinico_Id === this.tipoId('MOTIVO_CONSULTA'),
    ),
  );
  readonly diagnosticosCatalogo = computed(() =>
    this.catalogoClinico().filter(
      (item) => item.tipoCatalogoClinico_Id === this.tipoId('DIAGNOSTICO'),
    ),
  );
  readonly insumosCatalogo = computed(() =>
    this.catalogoClinico().filter((item) => item.tipoCatalogoClinico_Id === this.tipoId('INSUMO')),
  );
  readonly examenesCatalogo = toSignal(this.examenesService.getAll(this.empresaId()), {
    initialValue: [],
  });
  readonly tipoAtencionSeleccionadaId = computed(() => {
    const actual = this.atencionModel();
    if (actual.tipoAtencion_Id) {
      return actual.tipoAtencion_Id;
    }

    const porNombre = this.tiposAtencionCatalogo().find(
      (item) => item.nombre?.trim() === actual.tipoAtencion?.trim(),
    );
    return porNombre?._id || '';
  });
  readonly fichaActual = computed(
    () => this.fichas().find((item) => item._id === this.atencionModel().ficha_Id) ?? null,
  );
  readonly fichaFijada = computed(() => !!this.data()?.atencion?.ficha_Id);
  readonly fichaNombreSeleccionada = computed(() => {
    const ficha = this.fichaActual();
    return (
      ficha?.nombre?.trim() ||
      this.data()?.fichaNombre?.trim() ||
      this.data()?.atencion?.fichaNombre?.trim() ||
      ''
    );
  });
  readonly tutorFichaSeleccionada = computed(
    () =>
      this.fichaActual()?.tutorNombre?.trim() ||
      this.data()?.atencion?.fichaTutorNombre?.trim() ||
      this.data()?.tutorNombre?.trim() ||
      '',
  );
  readonly especieFichaSeleccionada = computed(
    () =>
      this.fichaActual()?.especieNombre?.trim() ||
      this.data()?.atencion?.fichaEspecieNombre?.trim() ||
      this.data()?.especieNombre?.trim() ||
      '',
  );
  readonly titulo = computed(() => {
    const accion = this.data()?.modo === 'agregar' ? 'Registrar Atención' : 'Editar Atención';
    const fichaNombre = this.fichaNombreSeleccionada();

    return fichaNombre ? `${accion} - ${fichaNombre}` : accion;
  });

  readonly isEditing = computed(() => !!this.data()?.atencion?._id);
  readonly guardando = signal(false);

  readonly atencionModel = signal<IAtencion>({
    ficha_Id: this.data()?.atencion?.ficha_Id || '',
    tipoAtencion_Id: this.data()?.atencion?.tipoAtencion_Id || '',
    empresa_Id: this.empresaId(),
    fechaAtencion: this.data()?.atencion?.fechaAtencion || new Date().toISOString(),
    tipoAtencion: this.data()?.atencion?.tipoAtencion || '',
    motivo_Id: this.data()?.atencion?.motivo_Id || '',
    motivo: this.data()?.atencion?.motivo || '',
    diagnostico_Id: this.data()?.atencion?.diagnostico_Id || '',
    diagnostico: this.data()?.atencion?.diagnostico || '',
    tratamiento: this.data()?.atencion?.tratamiento || '',
    valorTotal: this.data()?.atencion?.valorTotal || 0,
    vacunas: this.data()?.atencion?.vacunas || [],
    insumos: this.data()?.atencion?.insumos || [],
    examenes: this.data()?.atencion?.examenes || [],
    procedimientos: this.data()?.atencion?.procedimientos || [],
    recetas: this.data()?.atencion?.recetas || [],
    cobros: this.data()?.atencion?.cobros || [],
    resumenCobro: this.data()?.atencion?.resumenCobro || {
      subtotal: 0,
      descuentoTotal: 0,
      total: 0,
      pagado: 0,
      saldo: 0,
      estadoCobro: 'Pendiente',
    },
    estado: 'Activo',
    usuarioCrea_id: this.obtenerUsuarioId(),
  });

  readonly atencionForm = form(this.atencionModel, (schema) => {
    required(schema.ficha_Id, { message: 'Ficha es requerida' });
    required(schema.tipoAtencion, { message: 'Tipo de atención es requerido' });
  }) as any;

  readonly isFormInvalid = computed(() => !this.atencionForm().valid());
  readonly resumenCobroCalculado = computed(() => {
    const model = this.atencionModel();
    const procedimientosSubtotal = this.roundMoney(
      (model.procedimientos ?? []).reduce((total, item) => {
        const cantidad = this.toPositiveOrDefault(item.cantidad, 1);
        const precio = this.toPositive(item.precioUnitario, 0);
        const subtotal = this.toPositive(item.subtotal, cantidad * precio);
        return total + subtotal;
      }, 0),
    );
    const recetasSubtotal = this.roundMoney(
      (model.recetas ?? []).reduce((total, item) => {
        const cantidad = this.toPositiveOrDefault(item.cantidad, 1);
        const precio = this.toPositive(item.precioUnitario, 0);
        const subtotal = this.toPositive(item.subtotal, cantidad * precio);
        return total + subtotal;
      }, 0),
    );
    const cobrosBruto = this.roundMoney(
      (model.cobros ?? []).reduce((total, item) => {
        const cantidad = this.toPositiveOrDefault(item.cantidad, 1);
        const precio = this.toPositive(item.precioUnitario, 0);
        return total + cantidad * precio;
      }, 0),
    );
    const descuentoTotal = this.roundMoney(
      (model.cobros ?? []).reduce((total, item) => total + this.toPositive(item.descuento, 0), 0),
    );
    const subtotal = this.roundMoney(procedimientosSubtotal + recetasSubtotal + cobrosBruto);
    const total = this.roundMoney(Math.max(0, subtotal - descuentoTotal));
    const pagado = this.toPositive(model.resumenCobro?.pagado, 0);
    const saldo = this.roundMoney(Math.max(0, total - pagado));
    const estadoCobro =
      pagado >= total && total > 0 ? 'Pagado' : pagado > 0 ? 'Parcial' : 'Pendiente';

    return {
      subtotal,
      descuentoTotal,
      total,
      pagado,
      saldo,
      estadoCobro,
    } as const;
  });

  constructor() {
    effect(() => {
      const atencion = this.data()?.atencion;
      if (atencion) {
        this.atencionModel.set({
          ficha_Id: atencion.ficha_Id || '',
          tipoAtencion_Id: atencion.tipoAtencion_Id || '',
          empresa_Id: this.empresaId(),
          fechaAtencion: atencion.fechaAtencion || new Date().toISOString(),
          tipoAtencion: atencion.tipoAtencion || '',
          motivo_Id: atencion.motivo_Id || '',
          motivo: atencion.motivo || '',
          diagnostico_Id: atencion.diagnostico_Id || '',
          diagnostico: atencion.diagnostico || '',
          tratamiento: atencion.tratamiento || '',
          valorTotal: atencion.valorTotal || 0,
          vacunas: atencion.vacunas || [],
          insumos: atencion.insumos || [],
          procedimientos: atencion.procedimientos || [],
          recetas: atencion.recetas || [],
          cobros: atencion.cobros || [],
          resumenCobro: atencion.resumenCobro || {
            subtotal: 0,
            descuentoTotal: 0,
            total: 0,
            pagado: 0,
            saldo: 0,
            estadoCobro: 'Pendiente',
          },
          estado: 'Activo',
          usuarioCrea_id: this.obtenerUsuarioId(),
        });
      }
    });

    effect(() => {
      const resumen = this.resumenCobroCalculado();
      this.atencionModel.update((model) => {
        const actual = model.resumenCobro || {};
        const sinCambios =
          (model.valorTotal ?? 0) === resumen.total &&
          (actual.subtotal ?? 0) === resumen.subtotal &&
          (actual.descuentoTotal ?? 0) === resumen.descuentoTotal &&
          (actual.total ?? 0) === resumen.total &&
          (actual.pagado ?? 0) === resumen.pagado &&
          (actual.saldo ?? 0) === resumen.saldo &&
          (actual.estadoCobro ?? 'Pendiente') === resumen.estadoCobro;

        if (sinCambios) {
          return model;
        }

        return {
          ...model,
          valorTotal: resumen.total,
          resumenCobro: {
            ...actual,
            subtotal: resumen.subtotal,
            descuentoTotal: resumen.descuentoTotal,
            total: resumen.total,
            pagado: resumen.pagado,
            saldo: resumen.saldo,
            estadoCobro: resumen.estadoCobro,
          },
        };
      });
    });
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private toNumber(value: unknown, fallback = 0): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  private toPositive(value: unknown, fallback = 0): number {
    const parsed = this.toNumber(value, fallback);
    return parsed > 0 ? parsed : 0;
  }

  private toPositiveOrDefault(value: unknown, fallback = 1): number {
    const parsed = this.toNumber(value, fallback);
    return parsed > 0 ? parsed : fallback;
  }

  private recalculateSubtotal(cantidad: unknown, precioUnitario: unknown, descuento = 0): number {
    const qty = this.toPositiveOrDefault(cantidad, 1);
    const unit = this.toPositive(precioUnitario, 0);
    const disc = this.toPositive(descuento, 0);
    return this.roundMoney(Math.max(0, qty * unit - disc));
  }

  agregarProcedimientoItem(): void {
    const primero = this.procedimientosCatalogo()[0];
    const nuevo: IProcedimientoAplicado = {
      procedimiento_Id: primero?._id || '',
      nombre: primero?.nombre || '',
      cantidad: 1,
      precioUnitario: this.toPositive(primero?.precio, 0),
      subtotal: this.recalculateSubtotal(1, primero?.precio ?? 0),
    };

    this.atencionModel.update((model) => ({
      ...model,
      procedimientos: [...(model.procedimientos ?? []), nuevo],
    }));
  }

  eliminarProcedimientoItem(index: number): void {
    this.atencionModel.update((model) => ({
      ...model,
      procedimientos: (model.procedimientos ?? []).filter((_, i) => i !== index),
    }));
  }

  seleccionarProcedimiento(index: number, procedimientoId: string): void {
    const seleccion = this.procedimientosCatalogo().find((item) => item._id === procedimientoId);
    this.atencionModel.update((model) => {
      const procedimientos = [...(model.procedimientos ?? [])];
      const actual = procedimientos[index] ?? {};
      const cantidad = this.toPositiveOrDefault(actual.cantidad, 1);
      const precioUnitario = this.toPositive(seleccion?.precio, 0);

      procedimientos[index] = {
        ...actual,
        procedimiento_Id: procedimientoId,
        nombre: seleccion?.nombre || actual.nombre || '',
        precioUnitario,
        subtotal: this.recalculateSubtotal(cantidad, precioUnitario),
      };

      return {
        ...model,
        procedimientos,
      };
    });
  }

  actualizarProcedimientoCantidad(index: number, cantidad: string): void {
    this.atencionModel.update((model) => {
      const procedimientos = [...(model.procedimientos ?? [])];
      const actual = procedimientos[index] ?? {};
      const qty = this.toPositiveOrDefault(cantidad, 1);
      const precioUnitario = this.toPositive(actual.precioUnitario, 0);

      procedimientos[index] = {
        ...actual,
        cantidad: qty,
        subtotal: this.recalculateSubtotal(qty, precioUnitario),
      };

      return {
        ...model,
        procedimientos,
      };
    });
  }

  actualizarProcedimientoPrecio(index: number, precio: string): void {
    this.atencionModel.update((model) => {
      const procedimientos = [...(model.procedimientos ?? [])];
      const actual = procedimientos[index] ?? {};
      const cantidad = this.toPositiveOrDefault(actual.cantidad, 1);
      const precioUnitario = this.toPositive(precio, 0);

      procedimientos[index] = {
        ...actual,
        precioUnitario,
        subtotal: this.recalculateSubtotal(cantidad, precioUnitario),
      };

      return {
        ...model,
        procedimientos,
      };
    });
  }

  agregarRecetaItem(): void {
    const primero = this.medicamentosCatalogo()[0];
    const nuevo: IRecetaAplicada = {
      medicamento_Id: primero?._id || '',
      medicamento: primero?.nombre || '',
      dosis: '',
      frecuencia: '',
      duracionDias: 0,
      cantidad: 1,
      precioUnitario: this.toPositive(primero?.precio, 0),
      subtotal: this.recalculateSubtotal(1, primero?.precio ?? 0),
    };

    this.atencionModel.update((model) => ({
      ...model,
      recetas: [...(model.recetas ?? []), nuevo],
    }));
  }

  eliminarRecetaItem(index: number): void {
    this.atencionModel.update((model) => ({
      ...model,
      recetas: (model.recetas ?? []).filter((_, i) => i !== index),
    }));
  }

  actualizarRecetaTexto(index: number, campo: 'dosis' | 'frecuencia', valor: string): void {
    this.atencionModel.update((model) => {
      const recetas = [...(model.recetas ?? [])];
      recetas[index] = {
        ...recetas[index],
        [campo]: valor,
      };

      return {
        ...model,
        recetas,
      };
    });
  }

  seleccionarMedicamento(index: number, medicamentoId: string): void {
    const seleccion = this.medicamentosCatalogo().find((item) => item._id === medicamentoId);
    this.atencionModel.update((model) => {
      const recetas = [...(model.recetas ?? [])];
      const actual = recetas[index] ?? {};
      const cantidad = this.toPositiveOrDefault(actual.cantidad, 1);
      const precioUnitario = this.toPositive(seleccion?.precio, 0);

      recetas[index] = {
        ...actual,
        medicamento_Id: medicamentoId,
        medicamento: seleccion?.nombre || actual.medicamento || '',
        precioUnitario,
        subtotal: this.recalculateSubtotal(cantidad, precioUnitario),
      };

      return {
        ...model,
        recetas,
      };
    });
  }

  actualizarRecetaNumero(
    index: number,
    campo: 'duracionDias' | 'cantidad' | 'precioUnitario',
    valor: string,
  ): void {
    this.atencionModel.update((model) => {
      const recetas = [...(model.recetas ?? [])];
      const actual = recetas[index] ?? {};
      const duracionDias =
        campo === 'duracionDias'
          ? Math.max(0, Math.round(this.toNumber(valor, 0)))
          : Math.max(0, Math.round(this.toNumber(actual.duracionDias, 0)));
      const cantidad =
        campo === 'cantidad'
          ? this.toPositiveOrDefault(valor, 1)
          : this.toPositiveOrDefault(actual.cantidad, 1);
      const precioUnitario =
        campo === 'precioUnitario'
          ? this.toPositive(valor, 0)
          : this.toPositive(actual.precioUnitario, 0);

      recetas[index] = {
        ...actual,
        duracionDias,
        cantidad,
        precioUnitario,
        subtotal: this.recalculateSubtotal(cantidad, precioUnitario),
      };

      return {
        ...model,
        recetas,
      };
    });
  }

  agregarVacunaItem(): void {
    const primera = this.vacunasCatalogo()[0];
    const hoy = new Date().toISOString().slice(0, 10);
    const nueva: IVacunaAplicada = {
      vacuna_Id: primera?._id || '',
      nombre: primera?.nombre || '',
      dosis: '',
      costo: this.toPositive(primera?.precio, 0),
      numeroDosis: 1,
      fechaAplicacion: hoy,
      mesesSiguiente: 0,
      proximaFechaDosis: '',
      notificoTutor: false,
    };

    this.atencionModel.update((model) => ({
      ...model,
      vacunas: [...(model.vacunas ?? []), nueva],
    }));
  }

  seleccionarVacuna(index: number, vacunaId: string): void {
    const seleccion = this.vacunasCatalogo().find((item) => item._id === vacunaId);

    // Buscar el esquema correspondiente a esta vacuna
    const esquemas = this.esquemaVacunasCatalogo();
    let numeroDosis = 1;
    let mesesSiguiente = 0;

    if (seleccion?.esquemaVacuna_Id) {
      // Primero intentar encontrar en los esquemas cargados
      let esquemaCoincidente = esquemas.find((e) => e._id === seleccion.esquemaVacuna_Id);

      // Si no lo encuentra localmente, hacer una consulta al backend
      if (!esquemaCoincidente && seleccion.esquemaVacuna_Id) {
        this.esquemaVacunasService.getById(seleccion.esquemaVacuna_Id).subscribe((esquema) => {
          if (esquema?.dosis && esquema.dosis.length > 0) {
            const primeraDosis = esquema.dosis[0];
            const mesesSig =
              esquema.dosis.length > 1
                ? (esquema.dosis[1].mesesDesdePrimera || 0) - (primeraDosis.mesesDesdePrimera || 0)
                : 0;

            this.atencionModel.update((model) => {
              const vacunas = [...(model.vacunas ?? [])];
              const fechaAplicacion = vacunas[index]?.fechaAplicacion || '';
              const proximaFechaDosis =
                mesesSig > 0 && fechaAplicacion ? this.sumarMeses(fechaAplicacion, mesesSig) : '';

              vacunas[index] = {
                ...vacunas[index],
                numeroDosis: primeraDosis.numeroDosis || 1,
                mesesSiguiente: mesesSig,
                proximaFechaDosis,
              };
              return { ...model, vacunas };
            });
          }
        });
      } else if (
        esquemaCoincidente &&
        esquemaCoincidente.dosis &&
        esquemaCoincidente.dosis.length > 0
      ) {
        // Usar el esquema encontrado localmente
        const primeraDosis = esquemaCoincidente.dosis[0];
        numeroDosis = primeraDosis.numeroDosis || 1;

        // Calcular meses hasta la siguiente dosis (si existe)
        if (esquemaCoincidente.dosis.length > 1) {
          const segundaDosis = esquemaCoincidente.dosis[1];
          mesesSiguiente =
            (segundaDosis.mesesDesdePrimera || 0) - (primeraDosis.mesesDesdePrimera || 0);
        }
      }
    }

    this.atencionModel.update((model) => {
      const vacunas = [...(model.vacunas ?? [])];
      const fechaAplicacion = vacunas[index]?.fechaAplicacion || '';
      const proximaFechaDosis =
        mesesSiguiente > 0 && fechaAplicacion
          ? this.sumarMeses(fechaAplicacion, mesesSiguiente)
          : '';

      vacunas[index] = {
        ...vacunas[index],
        vacuna_Id: vacunaId,
        nombre: seleccion?.nombre || '',
        numeroDosis,
        mesesSiguiente,
        costo: this.toPositive(seleccion?.precio, 0),
        proximaFechaDosis,
      };
      return { ...model, vacunas };
    });
  }

  eliminarVacunaItem(index: number): void {
    this.atencionModel.update((model) => ({
      ...model,
      vacunas: (model.vacunas ?? []).filter((_, i) => i !== index),
    }));
  }

  actualizarVacunaTexto(
    index: number,
    campo: 'nombre' | 'dosis' | 'fechaAplicacion' | 'proximaFechaDosis',
    valor: string | Date,
  ): void {
    this.atencionModel.update((model) => {
      const vacunas = [...(model.vacunas ?? [])];

      // Convertir Date a string formato dd-MM-yyyy si es necesario
      let valorFormato = valor;
      if (valor instanceof Date) {
        valorFormato = this.formatearFecha(valor);
      }

      vacunas[index] = { ...vacunas[index], [campo]: valorFormato };

      // Si se actualiza la fecha de aplicación, recalcular la próxima dosis
      if (
        campo === 'fechaAplicacion' &&
        vacunas[index].mesesSiguiente &&
        vacunas[index].mesesSiguiente > 0
      ) {
        vacunas[index].proximaFechaDosis = this.sumarMeses(
          String(valorFormato),
          vacunas[index].mesesSiguiente || 0,
        );
      }

      return { ...model, vacunas };
    });
  }

  onProximaDosisChange(index: number, event: any, datepicker: MatDatepicker<Date>): void {
    const fecha = event.value as Date;
    if (!fecha) return;

    const fechaFormato = this.formatearFecha(fecha);
    console.log('Fecha próxima dosis:', fechaFormato);
    
    datepicker.close();
  }

  actualizarVacunaNumero(
    index: number,
    campo: 'numeroDosis' | 'mesesSiguiente' | 'costo',
    valor: string,
  ): void {
    this.atencionModel.update((model) => {
      const vacunas = [...(model.vacunas ?? [])];
      const actual = vacunas[index] ?? {};
      const numeroDosis =
        campo === 'numeroDosis'
          ? Math.max(1, Math.round(this.toNumber(valor, 1)))
          : (actual.numeroDosis ?? 1);
      const mesesSiguiente =
        campo === 'mesesSiguiente'
          ? Math.max(0, Math.round(this.toNumber(valor, 0)))
          : (actual.mesesSiguiente ?? 0);
      const costo =
        campo === 'costo' ? this.toPositive(valor, 0) : this.toPositive(actual.costo, 0);
      const proximaFechaDosis =
        campo === 'mesesSiguiente' && mesesSiguiente > 0 && actual.fechaAplicacion
          ? this.sumarMeses(actual.fechaAplicacion, mesesSiguiente)
          : (actual.proximaFechaDosis ?? '');

      vacunas[index] = { ...actual, numeroDosis, mesesSiguiente, costo, proximaFechaDosis };
      return { ...model, vacunas };
    });
  }

  agregarInsumoItem(): void {
    const primero = this.insumosCatalogo()[0];
    const nuevo: IInsumoUtilizado = {
      insumo_Id: primero?._id || '',
      nombre: primero?.nombre || '',
      cantidad: 1,
      costoUnitario: this.toPositive(primero?.precio, 0),
    };
    this.atencionModel.update((model) => ({
      ...model,
      insumos: [...(model.insumos ?? []), nuevo],
    }));
  }

  seleccionarInsumo(index: number, insumoId: string): void {
    const seleccion = this.insumosCatalogo().find((item) => item._id === insumoId);
    this.atencionModel.update((model) => {
      const insumos = [...(model.insumos ?? [])];
      insumos[index] = {
        ...insumos[index],
        insumo_Id: insumoId,
        nombre: seleccion?.nombre || '',
        costoUnitario: this.toPositive(seleccion?.precio, 0),
      };
      return { ...model, insumos };
    });
  }

  eliminarInsumoItem(index: number): void {
    this.atencionModel.update((model) => ({
      ...model,
      insumos: (model.insumos ?? []).filter((_, i) => i !== index),
    }));
  }

  actualizarInsumoTexto(index: number, valor: string): void {
    this.atencionModel.update((model) => {
      const insumos = [...(model.insumos ?? [])];
      insumos[index] = { ...insumos[index], nombre: valor };
      return { ...model, insumos };
    });
  }

  actualizarInsumoNumero(index: number, campo: 'cantidad' | 'costoUnitario', valor: string): void {
    this.atencionModel.update((model) => {
      const insumos = [...(model.insumos ?? [])];
      const actual = insumos[index] ?? {};
      const cantidad =
        campo === 'cantidad' ? this.toPositiveOrDefault(valor, 1) : (actual.cantidad ?? 1);
      const costoUnitario =
        campo === 'costoUnitario' ? this.toPositive(valor, 0) : (actual.costoUnitario ?? 0);
      insumos[index] = { ...actual, cantidad, costoUnitario };
      return { ...model, insumos };
    });
  }

  private sumarMeses(fecha: string, meses: number): string {
    const resultado = new Date(`${fecha}T00:00:00`);
    resultado.setMonth(resultado.getMonth() + meses);
    return resultado.toISOString().slice(0, 10);
  }

  private formatearFecha(fecha: Date): string {
    const dia = String(fecha.getDate()).padStart(2, '0');
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const año = fecha.getFullYear();
    return `${dia}/${mes}/${año}`;
  }

  agregarExamenItem(): void {
    const primero = this.examenesCatalogo()[0];
    const nuevo: IExamenAplicado = {
      examen_Id: primero?._id || '',
      nombre: primero?.nombre || '',
      estado: 'Pendiente',
      resultado: '',
      precio: primero?.precio || 0,
    };
    this.atencionModel.update((model) => ({
      ...model,
      examenes: [...(model.examenes ?? []), nuevo],
    }));
  }

  eliminarExamenItem(index: number): void {
    this.atencionModel.update((model) => ({
      ...model,
      examenes: (model.examenes ?? []).filter((_, i) => i !== index),
    }));
  }

  seleccionarExamen(index: number, examenId: string): void {
    const examen = this.examenesCatalogo().find((item) => item._id === examenId);
    this.atencionModel.update((model) => {
      const examenes = [...(model.examenes ?? [])];
      examenes[index] = {
        ...examenes[index],
        examen_Id: examenId,
        nombre: examen?.nombre || '',
        precio: examen?.precio || 0,
      };
      return { ...model, examenes };
    });
  }

  actualizarExamen(index: number, campo: 'estado' | 'resultado', valor: string): void {
    this.atencionModel.update((model) => {
      const examenes = [...(model.examenes ?? [])];
      examenes[index] = { ...examenes[index], [campo]: valor };
      return { ...model, examenes };
    });
  }

  agregarCobroItem(): void {
    const primero = this.tiposCobroCatalogo()[0];
    const nuevo: ICobroAplicado = {
      tipoCobro_Id: primero?._id || '',
      tipo: primero?.nombre || 'Servicio',
      descripcion: '',
      cantidad: 1,
      precioUnitario: 0,
      descuento: 0,
      subtotal: 0,
    };

    this.atencionModel.update((model) => ({
      ...model,
      cobros: [...(model.cobros ?? []), nuevo],
    }));
  }

  eliminarCobroItem(index: number): void {
    this.atencionModel.update((model) => ({
      ...model,
      cobros: (model.cobros ?? []).filter((_, i) => i !== index),
    }));
  }

  seleccionarTipoCobro(index: number, tipoCobroId: string): void {
    const seleccion = this.tiposCobroCatalogo().find((item) => item._id === tipoCobroId);
    this.atencionModel.update((model) => {
      const cobros = [...(model.cobros ?? [])];
      const actual = cobros[index] ?? {};

      cobros[index] = {
        ...actual,
        tipoCobro_Id: tipoCobroId,
        tipo: seleccion?.nombre || actual.tipo || 'Servicio',
      };

      return {
        ...model,
        cobros,
      };
    });
  }

  seleccionarTipoAtencion(tipoAtencionId: string): void {
    const seleccion = this.tiposAtencionCatalogo().find((item) => item._id === tipoAtencionId);
    this.atencionModel.update((model) => ({
      ...model,
      tipoAtencion_Id: tipoAtencionId,
      tipoAtencion: seleccion?.nombre?.trim() || '',
    }));
  }

  aplicarMotivoCatalogo(motivoId: string): void {
    const motivo = this.motivosCatalogo().find((item) => item._id === motivoId);
    if (!motivo) {
      return;
    }

    this.atencionModel.update((model) => ({
      ...model,
      motivo_Id: motivo._id,
      motivo: motivo.nombre.trim(),
    }));
  }

  aplicarDiagnosticoCatalogo(diagnosticoId: string): void {
    const diagnostico = this.diagnosticosCatalogo().find((item) => item._id === diagnosticoId);
    if (!diagnostico) {
      return;
    }

    this.atencionModel.update((model) => ({
      ...model,
      diagnostico_Id: diagnostico._id,
      diagnostico: diagnostico.nombre.trim(),
    }));
  }

  actualizarCobroTexto(index: number, campo: 'tipo' | 'descripcion', valor: string): void {
    this.atencionModel.update((model) => {
      const cobros = [...(model.cobros ?? [])];
      cobros[index] = {
        ...cobros[index],
        [campo]: valor,
      };

      return {
        ...model,
        cobros,
      };
    });
  }

  actualizarCobroNumero(
    index: number,
    campo: 'cantidad' | 'precioUnitario' | 'descuento',
    valor: string,
  ): void {
    this.atencionModel.update((model) => {
      const cobros = [...(model.cobros ?? [])];
      const actual = cobros[index] ?? {};
      const cantidad =
        campo === 'cantidad'
          ? this.toPositiveOrDefault(valor, 1)
          : this.toPositiveOrDefault(actual.cantidad, 1);
      const precioUnitario =
        campo === 'precioUnitario'
          ? this.toPositive(valor, 0)
          : this.toPositive(actual.precioUnitario, 0);
      const descuento =
        campo === 'descuento' ? this.toPositive(valor, 0) : this.toPositive(actual.descuento, 0);

      cobros[index] = {
        ...actual,
        cantidad,
        precioUnitario,
        descuento,
        subtotal: this.recalculateSubtotal(cantidad, precioUnitario, descuento),
      };

      return {
        ...model,
        cobros,
      };
    });
  }

  actualizarPagado(valor: string): void {
    const pagado = this.toPositive(valor, 0);
    this.atencionModel.update((model) => ({
      ...model,
      resumenCobro: {
        ...model.resumenCobro,
        pagado,
      },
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
