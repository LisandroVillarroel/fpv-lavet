import { Component, computed, effect, inject, signal, ChangeDetectorRef } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { catchError, distinctUntilChanged, map, of, startWith, switchMap, timer } from 'rxjs';
import { form, required, FormField } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule, MatDatepicker } from '@angular/material/datepicker';
import {
  MatNativeDateModule,
  MAT_DATE_FORMATS,
  DateAdapter,
  NativeDateAdapter,
} from '@angular/material/core';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { FormControl } from '@angular/forms';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import {
  ICatalogoClinico,
  obtenerIdTipoCatalogo,
} from '@features/mantenedores/catalogo-clinico/catalogo-clinico.interface';
import { CatalogoClinicoService } from '@features/mantenedores/catalogo-clinico/catalogo-clinico.service';
import { TipoCatalogoClinicoService } from '@features/mantenedores/tipos-catalogo-clinico/tipo-catalogo-clinico.service';
import { MotivoDiagnosticoPopupComponent } from './motivo-diagnostico-popup';
import { ITipoCatalogoClinico } from '@features/mantenedores/tipos-catalogo-clinico/tipo-catalogo-clinico.interface';
import { IMedicamento } from '@features/mantenedores/medicamentos/medicamento.interface';
import { MedicamentosService } from '@features/mantenedores/medicamentos/medicamentos.service';
import { IProcedimiento } from '@features/mantenedores/procedimientos/procedimiento.interface';
import { ProcedimientosService } from '@features/mantenedores/procedimientos/procedimientos.service';
import { ICargoAdicional } from '@features/mantenedores/cargos-adicionales/cargo-adicional.interface';
import { CargosAdicionalesService } from '@features/mantenedores/cargos-adicionales/cargos-adicionales.service';
import { IVacuna } from '@features/mantenedores/vacunas/vacuna.interface';
import { VacunasService } from '@features/mantenedores/vacunas/vacunas.service';
import { IEsquemaVacuna } from '@features/mantenedores/esquema-vacunas/esquema-vacuna.interface';
import { EsquemaVacunasService } from '@features/mantenedores/esquema-vacunas/esquema-vacunas.service';
import { ITipoAtencion } from '@features/mantenedores/tipos-atencion/tipo-atencion.interface';
import { TiposAtencionService } from '@features/mantenedores/tipos-atencion/tipos-atencion.service';
import { FichasService } from '@features/veterinaria/fichas/fichas.service';
import { InventarioService } from '@features/veterinaria/inventario/inventario.service';
import { IFicha } from '@features/veterinaria/fichas/ficha.interface';
import { ExamenesService } from '@features/mantenedores/examenes/examenes.service';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { NotificacioAlertnService } from '@shared/servicios/notificacionAlert';
import { formatRut } from '@app/shared/utiles/rut';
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
    CurrencyPipe,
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
    ReactiveFormsModule,
    FormField,
    TituloComponentePopup,
    MatAutocompleteModule,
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
  private readonly dialog = inject(MatDialog);
  private readonly atencionesService = inject(AtencionesService);
  private readonly fichasService = inject(FichasService);
  private readonly examenesService = inject(ExamenesService);
  private readonly catalogoClinicoService = inject(CatalogoClinicoService);
  private readonly tipoCatalogoService = inject(TipoCatalogoClinicoService);
  private readonly medicamentosService = inject(MedicamentosService);
  private readonly procedimientosService = inject(ProcedimientosService);
  private readonly cargosAdicionalesService = inject(CargosAdicionalesService);
  private readonly vacunasService = inject(VacunasService);
  private readonly esquemaVacunasService = inject(EsquemaVacunasService);
  private readonly tiposAtencionService = inject(TiposAtencionService);
  private readonly storage = inject(StorageService);
  private readonly notificacion = inject(NotificacioAlertnService);
  readonly uiMessages = {
    agregarVacuna: 'Agregar vacuna',
    agregarInsumo: 'Agregar insumo',
    agregarExamen: 'Agregar examen',
    agregarProcedimiento: 'Agregar procedimiento',
    agregarReceta: 'Agregar receta',
    agregarCargoAdicional: 'Agregar cargo adicional',
    noVacunas: 'No hay vacunas activas disponibles en Mantenedores.',
    noInsumosStock:
      'No hay artículos de la categoría Insumos con stock. Registra una entrada en Inventario.',
    noInsumosInventarioConCatalogo:
      'Hay insumos activos en Catálogo Clínico, pero no en Inventario con stock en la categoría Insumos. Registra una entrada en Inventario.',
    noExamenes: 'No hay exámenes activos disponibles en Mantenedores.',
    noProcedimientos: 'No hay procedimientos activos disponibles en Mantenedores.',
    noMedicamentos: 'No hay medicamentos activos disponibles en Mantenedores.',
    noCargosAdicionales: 'Registra un tipo de cargo adicional en Mantenedores.',
    noCargosAdicionalesDescripcion:
      'Para agregar extras, registra un tipo de cargo adicional en Mantenedores.',
    sinCargosAdicionales: 'Sin cargos adicionales.',
  } as const;

  readonly empresaId = computed(() => this.data()?.empresaId || '');
  private readonly fichaInicialId = this.data()?.atencion?.ficha_Id;
  private readonly fichaInicial = toSignal(
    this.fichaInicialId ? this.fichasService.obtenerPorId(this.fichaInicialId) : of(null),
    { initialValue: null },
  );
  readonly procedimientosCatalogo = toSignal(this.procedimientosService.getAll(this.empresaId()), {
    initialValue: [] as IProcedimiento[],
  });
  readonly medicamentosCatalogo = toSignal(this.medicamentosService.getAll(this.empresaId()), {
    initialValue: [] as IMedicamento[],
  });
  readonly catalogoCargosAdicionales = toSignal(this.cargosAdicionalesService.getAll(this.empresaId()), {
    initialValue: [] as ICargoAdicional[],
  });
  readonly cargosAdicionales = computed(() => this.catalogoCargosAdicionales().filter(
    (tipo) => !/^(?:pago\s+(?:de\s+)?)?(consulta|insumos?|medicamentos?|procedimientos?)$/i.test(tipo.nombre.trim()),
  ));
  readonly cargosAdicionalesIds = computed(() => new Set(this.cargosAdicionales().map(tipo => tipo._id)));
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
  private catalogoPorTipo(codigo: string): ICatalogoClinico[] {
    const id = this.tiposCatalogo().find((tipo) => tipo.codigo === codigo)?._id;
    return id
      ? this.catalogoClinico().filter((item) => obtenerIdTipoCatalogo(item.tipoCatalogoClinico_Id) === id)
      : [];
  }
  readonly motivosCatalogo = computed(() => this.catalogoPorTipo('MOTIVO_CONSULTA'));
  readonly diagnosticosCatalogo = computed(() => this.catalogoPorTipo('DIAGNOSTICO'));
  readonly insumosCatalogoClinico = computed(() => this.catalogoPorTipo('INSUMO'));
  readonly mensajeInsumosSinStock = computed(() =>
    this.insumosCatalogoClinico().length
      ? this.uiMessages.noInsumosInventarioConCatalogo
      : this.uiMessages.noInsumosStock,
  );
  readonly articulos = toSignal(inject(InventarioService).listarArticulos(this.empresaId()), {
    initialValue: [],
  });
  private normalizeToken(value: unknown): string {
    return String(value ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  private esCategoriaInsumos(nombreCategoria: unknown): boolean {
    const normalized = this.normalizeToken(nombreCategoria).replace(/\s+/g, '');
    return normalized === 'insumo' || normalized === 'insumos';
  }

  readonly insumosCatalogo = computed(() => {
    const anteriores: IInsumoUtilizado[] = this.data()?.atencion?.insumos ?? [];
    return this.articulos()
      .filter((item) =>
        item._id &&
        item.estado === 'Activo' &&
        this.esCategoriaInsumos(item.categoriaProducto?.nombre),
      )
      .map(item => {
        const previos = anteriores.filter(prev => prev.articuloInventario_Id === item._id);
        return {
          ...item,
          disponible: item.cantidad + previos.reduce((total, prev) => total + (prev.cantidad ?? 1), 0),
          precioVenta: previos[0]?.costoUnitario ?? item.precioVenta ?? 0,
        };
      })
      .filter(item => item.disponible > 0);
  });

  readonly errorInsumos = computed(() => {
    const cantidades = new Map<string, number>();
    for (const item of this.atencionModel().insumos ?? []) {
      if (item.insumo_Id) continue;
      const id = item.articuloInventario_Id;
      if (!id) return 'Selecciona un artículo de Inventario para cada insumo.';
      const cantidad = (cantidades.get(id) ?? 0) + (item.cantidad ?? 0);
      cantidades.set(id, cantidad);
      if (!item.cantidad || item.cantidad <= 0) return 'La cantidad debe ser mayor que cero.';
      const disponible = this.insumosCatalogo().find(articulo => articulo._id === id)?.disponible ?? 0;
      if (cantidad > disponible) {
        return `Stock insuficiente para ${item.nombre}. Disponible: ${disponible}.`;
      }
    }
    return '';
  });

  // Filtered motivos based on search
  readonly motivosFiltrados = computed(() => {
    const search = (this.motivoSearchValue() || '').toLowerCase();
    return this.motivosCatalogo().filter((item) =>
      item.nombre.toLowerCase().includes(search),
    );
  });

  // Filtered diagnósticos based on search
  readonly diagnosticosFiltrados = computed(() => {
    const search = (this.diagnosticoSearchValue() || '').toLowerCase();
    return this.diagnosticosCatalogo().filter((item) =>
      item.nombre.toLowerCase().includes(search),
    );
  });

  readonly examenesCatalogo = toSignal(this.examenesService.getAll(this.empresaId()), {
    initialValue: [],
  });
  readonly etiquetaTarifa = computed(() => {
    const tipo = this.atencionModel().tipoAtencion?.trim();
    return tipo ? `Valor de ${tipo.toLowerCase()}` : 'Valor del tipo de atención';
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
  readonly fichaSearchControl = new FormControl<string | IFicha>('', {
    nonNullable: true,
    validators: (control) => control.value?._id ? null : { fichaRequerida: true },
  });
  private readonly fichaBusqueda = toSignal(this.fichaSearchControl.valueChanges, { initialValue: '' });
  readonly formatRut = formatRut;
  readonly mostrarFicha = (valor: string | IFicha | null) =>
    typeof valor === 'string' ? valor : valor?.nombre ?? '';

  readonly resultadoFichas = toSignal(
    this.fichaSearchControl.valueChanges.pipe(
      map((valor) => typeof valor === 'string' ? valor.trim() : ''),
      distinctUntilChanged(),
      switchMap((texto) => {
        if (texto.length < 3) return of({ fichas: [], mensaje: '' });
        return timer(250).pipe(
          switchMap(() => this.fichasService.buscarPorEmpresa(this.empresaId(), texto)),
          map((fichas) => ({ fichas, mensaje: fichas.length ? '' : 'No se encontraron fichas' })),
          startWith({ fichas: [], mensaje: 'Buscando fichas…' }),
          catchError(() => of({ fichas: [], mensaje: 'Error al buscar fichas. Vuelve a intentarlo.' })),
        );
      }),
    ),
    { initialValue: { fichas: [], mensaje: '' } },
  );

  readonly fichaActual = computed(() => {
    const valor = this.fichaBusqueda();
    return typeof valor === 'string' ? this.fichaInicial() : valor;
  });
  readonly sinFicha = computed(() => !this.atencionModel().ficha_Id);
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
    tarifaBase: this.data()?.atencion?.tarifaBase ?? 0,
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

  // Form controls para autocomplete de motivo y diagnóstico
  readonly motivoSearchControl = new FormControl('');
  readonly diagnosticoSearchControl = new FormControl('');

  // Signals para los valores de búsqueda (se actualizan cuando el FormControl cambia)
  // startWith('') asegura que se emita el valor inicial antes de cualquier cambio del usuario
  readonly motivoSearchValue = toSignal(this.motivoSearchControl.valueChanges.pipe(startWith('')), {
    initialValue: '',
  });
  readonly diagnosticoSearchValue = toSignal(this.diagnosticoSearchControl.valueChanges.pipe(startWith('')), {
    initialValue: '',
  });

  readonly atencionForm = form(this.atencionModel, (schema) => {
    required(schema.ficha_Id, { message: 'Ficha es requerida' });
    required(schema.tipoAtencion, { message: 'Tipo de atención es requerido' });
  }) as any;

  readonly isFormInvalid = computed(() => !this.atencionForm().valid() ||
    !!this.errorInsumos() ||
    this.atencionModel().recetas?.some((item) => this.entregaInvalida(item)) === true);

  entregaInvalida(item: IRecetaAplicada): boolean {
    return item.cantidadEntregada != null &&
      (item.cantidadEntregada <= 0 || item.cantidadEntregada > (item.cantidad ?? 1));
  }
  readonly totalInsumos = computed(() =>
    (this.atencionModel().insumos ?? []).reduce((total, item) => total + this.subtotalInsumo(item), 0),
  );
  readonly totalExamenes = computed(() =>
    (this.atencionModel().examenes ?? []).reduce((total, examen) => total + (examen.precio ?? 0), 0),
  );
  readonly precioProcedimientoEnEdicion = signal<number | null>(null);
  readonly precioRecetaEnEdicion = signal<number | null>(null);
  readonly precioCargoEnEdicion = signal<number | null>(null);

  subtotalCargo(item: ICobroAplicado): number {
    return item.subtotal ?? this.recalculateSubtotal(item.cantidad, item.precioUnitario, item.descuento);
  }

  readonly totalCargosAdicionales = computed(() =>
    this.roundMoney((this.atencionModel().cobros ?? []).reduce(
      (total, item) => total + this.subtotalCargo(item), 0,
    )),
  );

  subtotalProcedimiento(item: IProcedimientoAplicado): number {
    const cantidad = this.toPositiveOrDefault(item.cantidad, 1);
    const precio = this.toPositive(item.precioUnitario, 0);
    return this.toPositive(item.subtotal, cantidad * precio);
  }
  readonly totalProcedimientos = computed(() =>
    this.roundMoney((this.atencionModel().procedimientos ?? []).reduce(
      (total, item) => total + this.subtotalProcedimiento(item), 0,
    )),
  );
  readonly totalRecetas = computed(() =>
    this.roundMoney((this.atencionModel().recetas ?? []).reduce((total, item) => total + (item.subtotal ?? 0), 0)),
  );
  readonly resumenCobroCalculado = computed(() => {
    const model = this.atencionModel();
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
    const vacunas = (model.vacunas ?? []).reduce((total, item) => total + this.toPositive(item.costo), 0);
    const subtotal = this.roundMoney((model.tarifaBase ?? 0) + this.roundMoney(vacunas) +
      this.totalInsumos() + this.totalExamenes() + this.totalProcedimientos() + this.totalRecetas() + cobrosBruto);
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
    this.fichaSearchControl.valueChanges.pipe(takeUntilDestroyed()).subscribe((valor) => {
      const ficha_Id = typeof valor === 'string' ? '' : valor._id ?? '';
      this.atencionModel.update((model) => model.ficha_Id === ficha_Id ? model : { ...model, ficha_Id });
    });

    effect(() => {
      const atencion = this.data()?.atencion;
      if (atencion) {
        this.atencionModel.set({
          ficha_Id: atencion.ficha_Id || '',
          tipoAtencion_Id: atencion.tipoAtencion_Id || '',
          tarifaBase: atencion.tarifaBase ?? 0,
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
          examenes: atencion.examenes || [],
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

    effect(() => {
      const tipoAtencionId = this.atencionModel().tipoAtencion_Id?.trim();
      if (!tipoAtencionId) {
        return;
      }

      const seleccion = this.tiposAtencionCatalogo().find((item) => item._id === tipoAtencionId);
      if (!seleccion) {
        return;
      }

      const tipoAtencion = seleccion.nombre?.trim() || '';
      const tarifaBase = this.toNumber(seleccion.tarifaBase, 0);

      this.atencionModel.update((model) => {
        const mismaTarifa = this.toNumber(model.tarifaBase, 0) === tarifaBase;
        const mismoTipo = (model.tipoAtencion ?? '').trim() === tipoAtencion;

        if (mismaTarifa && mismoTipo) {
          return model;
        }

        return {
          ...model,
          tipoAtencion: tipoAtencion || model.tipoAtencion,
          tarifaBase,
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
    if (!primero) {
      this.notificacion.warning('Procedimientos', this.uiMessages.noProcedimientos);
      return;
    }

    const nuevo: IProcedimientoAplicado = {
      procedimiento_Id: primero._id || '',
      nombre: primero.nombre || '',
      cantidad: 1,
      precioUnitario: this.toPositive(primero.precio, 0),
      subtotal: this.recalculateSubtotal(1, primero.precio ?? 0),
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
    if (!primero) {
      this.notificacion.warning('Recetas', this.uiMessages.noMedicamentos);
      return;
    }

    const nuevo: IRecetaAplicada = {
      medicamento_Id: primero._id || '',
      medicamento: primero.nombre || '',
      dosis: '',
      frecuencia: '',
      duracionDias: 0,
      cantidad: 1,
      cantidadEntregada: null,
      precioUnitario: this.toPositive(primero.precio, 0),
      subtotal: 0,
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
      const precioUnitario = this.toPositive(seleccion?.precio, 0);

      recetas[index] = {
        ...actual,
        medicamento_Id: medicamentoId,
        medicamento: seleccion?.nombre || actual.medicamento || '',
        precioUnitario,
        subtotal: this.roundMoney((actual.cantidadEntregada ?? 0) * precioUnitario),
      };

      return {
        ...model,
        recetas,
      };
    });
  }

  actualizarRecetaNumero(
    index: number,
    campo: 'duracionDias' | 'cantidad' | 'precioUnitario' | 'cantidadEntregada',
    valor: string | null,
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
      const cantidadEntregada = campo === 'cantidadEntregada'
        ? (valor === null ? null : this.toPositive(valor, 0))
        : actual.cantidadEntregada;

      recetas[index] = {
        ...actual,
        duracionDias,
        cantidad,
        cantidadEntregada,
        precioUnitario,
        subtotal: this.roundMoney((cantidadEntregada ?? 0) * precioUnitario),
      };

      return {
        ...model,
        recetas,
      };
    });
  }

  agregarVacunaItem(): void {
    const primera = this.vacunasCatalogo()[0];
    if (!primera) {
      this.notificacion.warning('Vacunas', this.uiMessages.noVacunas);
      return;
    }

    const hoy = new Date().toISOString().slice(0, 10);
    const nueva: IVacunaAplicada = {
      vacuna_Id: primera._id || '',
      nombre: primera.nombre || '',
      dosis: '',
      costo: this.toPositive(primera.precio, 0),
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

  subtotalInsumo(item: IInsumoUtilizado): number {
    return this.recalculateSubtotal(item.cantidad, item.costoUnitario);
  }

  agregarInsumoItem(): void {
    if (!this.insumosCatalogo().length) {
      this.notificacion.warning('Insumos', this.mensajeInsumosSinStock());
      return;
    }

    const nuevo: IInsumoUtilizado = { cantidad: 1, costoUnitario: 0 };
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
        insumo_Id: undefined,
        articuloInventario_Id: seleccion?._id,
        nombre: seleccion?.nombreProducto || '',
        costoUnitario: seleccion?.precioVenta ?? 0,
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
        campo === 'cantidad' ? this.toPositive(valor, 0) : (actual.cantidad ?? 1);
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
    if (!primero) {
      this.notificacion.warning('Exámenes', this.uiMessages.noExamenes);
      return;
    }

    const nuevo: IExamenAplicado = {
      examen_Id: primero._id || '',
      nombre: primero.nombre || '',
      estado: 'Pendiente',
      resultado: '',
      precio: primero.precio || 0,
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
    const primero = this.cargosAdicionales()[0];
    if (!primero) {
      this.notificacion.warning('Cargos adicionales', this.uiMessages.noCargosAdicionales);
      return;
    }

    const nuevo: ICobroAplicado = {
      cargoAdicional_Id: primero._id || '',
      tipo: primero.nombre || 'Servicio',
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

  seleccionarCargoAdicional(index: number, cargoAdicionalId: string): void {
    const seleccion = this.catalogoCargosAdicionales().find((item) => item._id === cargoAdicionalId);
    this.atencionModel.update((model) => {
      const cobros = [...(model.cobros ?? [])];
      const actual = cobros[index] ?? {};

      cobros[index] = {
        ...actual,
        cargoAdicional_Id: cargoAdicionalId,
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
      tarifaBase: this.toNumber(seleccion?.tarifaBase, 0),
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
    this.motivoSearchControl.reset();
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
    this.diagnosticoSearchControl.reset();
  }

  limpiarMotivo(): void {
    this.atencionModel.update((model) => ({
      ...model,
      motivo_Id: '',
      motivo: '',
    }));
    this.motivoSearchControl.reset();
  }

  limpiarDiagnostico(): void {
    this.atencionModel.update((model) => ({
      ...model,
      diagnostico_Id: '',
      diagnostico: '',
    }));
    this.diagnosticoSearchControl.reset();
  }

  openMotivosDialog(): void {
    const empresaId = this.empresaId();
    const motivoTipoId = this.tiposCatalogo().find((tipo) => tipo.codigo === 'MOTIVO_CONSULTA')?._id;
    
    if (!motivoTipoId) {
      console.error('No se encontró el tipo de catálogo para motivos');
      return;
    }

    const dialogRef = this.dialog.open(MotivoDiagnosticoPopupComponent, {
      data: {
        tipoCatalogoClinico_Id: motivoTipoId,
        empresa_Id: empresaId,
        titulo: 'motivo',
      },
      width: '450px',
      disableClose: false,
    });

    dialogRef.afterClosed().subscribe((nuevoMotivo: ICatalogoClinico | undefined) => {
      if (nuevoMotivo) {
        this.motivoSearchControl.setValue(nuevoMotivo.nombre);
        this.aplicarMotivoCatalogo(nuevoMotivo._id!);
      }
    });
  }

  openDiagnosticosDialog(): void {
    const empresaId = this.empresaId();
    const diagnosticoTipoId = this.tiposCatalogo().find((tipo) => tipo.codigo === 'DIAGNOSTICO')?._id;
    
    if (!diagnosticoTipoId) {
      console.error('No se encontró el tipo de catálogo para diagnósticos');
      return;
    }

    const dialogRef = this.dialog.open(MotivoDiagnosticoPopupComponent, {
      data: {
        tipoCatalogoClinico_Id: diagnosticoTipoId,
        empresa_Id: empresaId,
        titulo: 'diagnóstico',
      },
      width: '450px',
      disableClose: false,
    });

    dialogRef.afterClosed().subscribe((nuevoDiagnostico: ICatalogoClinico | undefined) => {
      if (nuevoDiagnostico) {
        this.diagnosticoSearchControl.setValue(nuevoDiagnostico.nombre);
        this.aplicarDiagnosticoCatalogo(nuevoDiagnostico._id!);
      }
    });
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
    campo: 'cantidad' | 'precioUnitario',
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
      const descuento = this.toPositive(actual.descuento, 0);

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
        error: (error: unknown) => {
          this.guardando.set(false);
          const mensaje = error instanceof Error ? error.message : 'No fue posible actualizar la atención.';
          this.notificacion.error('Atención', mensaje);
        },
      });
      return;
    }

    this.atencionesService.crear(payload).subscribe({
      next: (atencion) => {
        this.guardando.set(false);
        this.dialogRef.close(atencion);
      },
      error: (error: unknown) => {
        this.guardando.set(false);
        const mensaje = error instanceof Error ? error.message : 'No fue posible registrar la atención.';
        this.notificacion.error('Atención', mensaje);
      },
    });
  }

  cancelar() {
    this.dialogRef.close();
  }
}
