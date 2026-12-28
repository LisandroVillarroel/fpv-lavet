import { registerLocaleData } from '@angular/common';
import localeEsCl from '@angular/common/locales/es-CL';
import { LOCALE_ID } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { By } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import AtencionForm from './atencion-form';
import { AtencionesService } from './atenciones.service';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';

describe('AtencionForm', () => {
  beforeEach(() => {
    registerLocaleData(localeEsCl);
    TestBed.configureTestingModule({
      imports: [AtencionForm],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'es-CL' },
        { provide: MAT_DIALOG_DATA, useValue: { empresaId: 'empresa' } },
        { provide: MatDialogRef, useValue: {} },
      ],
    });
  });

  it('busca al escribir y habilita la atención solo mientras haya una ficha seleccionada', async () => {
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    const url = '/ficha/empresa/empresa';
    fixture.detectChanges();
    const input = fixture.debugElement.query(By.css('input[aria-label^="Buscar ficha"]'));
    const trigger = input.injector.get(MatAutocompleteTrigger);
    const detalle: HTMLFieldSetElement = fixture.nativeElement.querySelector('fieldset.detalle-atencion');
    const buscar = (texto: string) => {
      input.nativeElement.focus();
      input.nativeElement.value = texto;
      input.nativeElement.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      buscar('lu');
      vi.advanceTimersByTime(300);
      http.expectNone(req => req.url.endsWith(url));
      expect(trigger.panelOpen).toBe(false);
      buscar('lun');
      vi.advanceTimersByTime(249);
      http.expectNone(req => req.url.endsWith(url));
      buscar('José Díaz');
      vi.advanceTimersByTime(250);
      const anterior = http.expectOne(req => req.params.get('buscar') === 'José Díaz');
      buscar('12345678K');
      expect(anterior.cancelled).toBe(true);
      vi.advanceTimersByTime(250);
      http.expectOne(req => req.url.endsWith(url) && req.params.get('buscar') === '12345678K').flush({
        data: [
          { _id: '1', nombre: 'Luna', tutor_Id: { _id: 'a', nombres: 'José', apellidoPaterno: 'Díaz', rutUsuario: '12.345.678-K' } },
        ],
      });
    } finally {
      vi.useRealTimers();
    }
    fixture.detectChanges();
    await fixture.whenStable();
    expect(detalle.disabled).toBe(true);
    expect(form.atencionModel().ficha_Id).toBe('');
    const panel: HTMLElement = trigger.autocomplete.panel.nativeElement;
    const opcion = panel.querySelector<HTMLElement>('[role="option"]');
    expect(opcion?.textContent).toContain('José Díaz');
    expect(opcion?.textContent).toContain('12.345.678-K');
    opcion?.click();
    fixture.detectChanges();
    expect(detalle.disabled).toBe(false);
    expect(form.atencionModel().ficha_Id).toBe('1');
    expect(form.tutorFichaSeleccionada()).toBe('José Díaz');
    buscar('');
    expect(detalle.disabled).toBe(true);
    expect(form.atencionModel().ficha_Id).toBe('');
    expect(form.isFormInvalid()).toBe(true);
  });

  for (const campo of ['motivo', 'diagnóstico']) {
    it(`permite crear un ${campo} desde la lista sin coincidencias`, async () => {
      const fixture = TestBed.createComponent(AtencionForm);
      const form = fixture.componentInstance;
      const aperturas: string[] = [];
      form.atencionModel.update(model => ({ ...model, ficha_Id: '1' }));
      form.openMotivosDialog = () => aperturas.push('motivo');
      form.openDiagnosticosDialog = () => aperturas.push('diagnóstico');
      fixture.detectChanges();
      const input = fixture.debugElement.query(By.css(`input[placeholder$="${campo}"]`));
      input.nativeElement.focus();
      input.nativeElement.value = 'prueba';
      input.nativeElement.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await fixture.whenStable();
      const trigger = input.injector.get(MatAutocompleteTrigger);
      expect(trigger.panelOpen).toBe(true);
      const panel: HTMLElement = trigger.autocomplete.panel.nativeElement;
      const opcion = panel.querySelector<HTMLElement>('[role="option"]');
      expect(opcion?.textContent).toContain(`Crear ${campo}`);
      opcion?.click();
      expect(aperturas).toEqual([campo]);
    });
  }

  it('reemplaza la tarifa base al cambiar el tipo y suma una sola vez cada apartado', () => {
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    TestBed.inject(HttpTestingController).expectOne(req => req.url.includes('/tipo-atencion?')).flush({
      data: [
        { _id: 'consulta', nombre: 'Consulta', tarifaBase: 15000 },
        { _id: 'control', nombre: 'Control', tarifaBase: 0 },
      ],
    });
    form.atencionModel.update(model => ({ ...model, vacunas: [{ costo: 5000 }],
      insumos: [{ cantidad: 2, costoUnitario: 1000 }], examenes: [{ precio: 8000 }],
      procedimientos: [{ subtotal: 4000 }], recetas: [{ subtotal: 3000 }],
      cobros: [{ cantidad: 1, precioUnitario: 2000, descuento: 500 }],
    }));
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.textContent).toContain('Valor del tipo de atención');
    form.seleccionarTipoAtencion('consulta');
    expect(form.resumenCobroCalculado().total).toBe(38500);
    fixture.detectChanges();
    expect(host.textContent).toContain('Valor de consulta');
    expect(host.querySelector('.resumen-atencion')?.textContent).toMatch(/Total de la atención\s*\$\s*38\.500/);
    expect(host.querySelector('input[title="Pagado"], input[title="Descuento"]')).toBeNull();
    form.seleccionarTipoAtencion('control');
    fixture.detectChanges();
    expect(host.textContent).toContain('Valor de control');
    expect(form.resumenCobroCalculado().total).toBe(23500);
  });

  it('actualiza la tarifa vigente aunque el tipo seleccionado sea el mismo de la atención original', () => {
    TestBed.overrideProvider(MAT_DIALOG_DATA, {
      useValue: {
        empresaId: 'empresa',
        atencion: {
          _id: 'at-1',
          ficha_Id: 'f-1',
          empresa_Id: 'empresa',
          tipoAtencion_Id: 'consulta',
          tipoAtencion: 'Consulta',
          tarifaBase: 0,
          estado: 'Activo',
          usuarioCrea_id: 'u-1',
        },
      },
    });
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    TestBed.inject(HttpTestingController).expectOne(req => req.url.includes('/tipo-atencion?')).flush({
      data: [
        { _id: 'consulta', nombre: 'Consulta', tarifaBase: 32000 },
      ],
    });

    form.seleccionarTipoAtencion('consulta');

    expect(form.atencionModel().tarifaBase).toBe(32000);
    expect(form.resumenCobroCalculado().total).toBe(32000);
  });

  it('sincroniza tarifa base al abrir edición aunque no cambien el selector', () => {
    TestBed.overrideProvider(MAT_DIALOG_DATA, {
      useValue: {
        empresaId: 'empresa',
        atencion: {
          _id: 'at-1',
          ficha_Id: 'f-1',
          empresa_Id: 'empresa',
          tipoAtencion_Id: 'consulta',
          tipoAtencion: 'Consulta',
          tarifaBase: 0,
          estado: 'Activo',
          usuarioCrea_id: 'u-1',
        },
      },
    });
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    TestBed.inject(HttpTestingController).expectOne(req => req.url.includes('/tipo-atencion?')).flush({
      data: [
        { _id: 'consulta', nombre: 'Consulta', tarifaBase: 15000 },
      ],
    });
    fixture.detectChanges();

    expect(form.atencionModel().tarifaBase).toBe(15000);
    expect(form.resumenCobroCalculado().total).toBe(15000);
  });

  it('mantiene exámenes existentes al abrir en modo edición', () => {
    TestBed.overrideProvider(MAT_DIALOG_DATA, {
      useValue: {
        empresaId: 'empresa',
        atencion: {
          _id: 'at-1',
          ficha_Id: 'f-1',
          empresa_Id: 'empresa',
          tipoAtencion_Id: 'consulta',
          tipoAtencion: 'Consulta',
          tarifaBase: 12000,
          examenes: [{ examen_Id: 'ex-1', nombre: 'Hemograma', precio: 18000 }],
          estado: 'Activo',
          usuarioCrea_id: 'u-1',
        },
      },
    });

    const form = TestBed.createComponent(AtencionForm).componentInstance;

    expect(form.atencionModel().examenes?.length).toBe(1);
    expect(form.atencionModel().examenes?.[0].nombre).toBe('Hemograma');
    expect(form.totalExamenes()).toBe(18000);
  });

  it('muestra cargos activos y agrega usando el catálogo disponible', () => {
    const form = TestBed.createComponent(AtencionForm).componentInstance;
    TestBed.inject(HttpTestingController).expectOne(req => req.url.includes('/cargo-adicional?')).flush({
      data: ['Consulta', 'Insumo', 'Medicamento', 'Procedimiento', 'Traslado'].map(nombre => ({ _id: nombre, nombre, estado: 'Activo' })),
    });
    form.atencionModel.update(model => ({ ...model, cobros: [{ tipo: 'Histórico', precioUnitario: 8000 }] }));
    form.agregarCobroItem();
    expect(form.cargosAdicionales().map(tipo => tipo.nombre)).toEqual(
      ['Consulta', 'Insumo', 'Medicamento', 'Procedimiento', 'Traslado'],
    );
    expect(form.atencionModel().cobros?.map(item => item.tipo)).toEqual(['Histórico', 'Consulta']);
  });

  it('formatea el precio y el subtotal de cargos y suma solo los cargos después del descuento', () => {
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    form.atencionModel.update(model => ({ ...model, tarifaBase: 5000, cobros: [
      { cantidad: 2, precioUnitario: 10000, descuento: 1500 }, { cantidad: 1, precioUnitario: 3000 },
    ] }));
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const precio = host.querySelector<HTMLInputElement>('.items-grid-cobro input[title="Precio Unitario"]')!;
    const subtotal = host.querySelector<HTMLInputElement>('.items-grid-cobro input[title="Subtotal"]')!;
    expect(precio.value).toMatch(/^\$\s*10\.000$/);
    expect(subtotal.value).toMatch(/^\$\s*18\.500$/);
    expect(host.textContent).toMatch(/Cargos adicionales · Total:\s*\$\s*21\.500/);
    precio.focus();
    fixture.detectChanges();
    precio.value = '12000';
    precio.dispatchEvent(new Event('input'));
    precio.blur();
    fixture.detectChanges();
    expect(precio.value).toMatch(/^\$\s*12\.000$/);
    expect(subtotal.value).toMatch(/^\$\s*22\.500$/);
    expect(host.textContent).toMatch(/Cargos adicionales · Total:\s*\$\s*25\.500/);
  });

  it('usa el precio de venta y valida el stock sumando las filas del mismo artículo', () => {
    const form = TestBed.createComponent(AtencionForm).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    http.expectOne((req) => req.url.endsWith('/inventario/articulos')).flush({
      data: [
        { _id: 'a', nombreProducto: 'Gasa', cantidad: 2, estado: 'Activo', precioVenta: 500, costoUnitario: 100, categoriaInventario: { nombre: 'Insumos' } },
        { _id: 'b', nombreProducto: 'Catéter', cantidad: 0, estado: 'Activo', categoriaInventario: { nombre: 'Insumos' } },
        { _id: 'c', nombreProducto: 'Producto de venta', cantidad: 10, estado: 'Activo', precioVenta: 1000, categoriaInventario: { nombre: 'Farmacia' } },
      ],
    });
    expect(form.insumosCatalogo().map(item => item.nombreProducto)).toEqual(['Gasa']);
    form.agregarInsumoItem();
    expect(form.errorInsumos()).toContain('Selecciona');
    form.seleccionarInsumo(0, 'a');
    form.actualizarInsumoNumero(0, 'cantidad', '2');
    expect(form.totalInsumos()).toBe(1000);
    expect(form.errorInsumos()).toBe('');
    form.agregarInsumoItem();
    form.seleccionarInsumo(1, 'a');
    expect(form.errorInsumos()).toContain('Stock insuficiente');
  });

  it('muestra advertencia y no agrega filas de insumos cuando no hay stock', () => {
    const form = TestBed.createComponent(AtencionForm).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    const warningSpy = vi
      .spyOn((form as any).notificacion, 'warning')
      .mockImplementation(() => undefined as any);
    http.expectOne((req) => req.url.endsWith('/inventario/articulos')).flush({ data: [] });

    form.agregarInsumoItem();

    expect(form.atencionModel().insumos?.length ?? 0).toBe(0);
    expect(warningSpy).toHaveBeenCalledWith(
      'Insumos',
      'No hay artículos de la categoría Insumos con stock. Registra una entrada en Inventario.',
    );
  });

  it('muestra advertencia y no agrega items cuando faltan catálogos base', () => {
    const form = TestBed.createComponent(AtencionForm).componentInstance;
    const warningSpy = vi
      .spyOn((form as any).notificacion, 'warning')
      .mockImplementation(() => undefined as any);

    form.agregarVacunaItem();
    form.agregarExamenItem();
    form.agregarProcedimientoItem();
    form.agregarRecetaItem();
    form.agregarCobroItem();

    expect(form.atencionModel().vacunas?.length ?? 0).toBe(0);
    expect(form.atencionModel().examenes?.length ?? 0).toBe(0);
    expect(form.atencionModel().procedimientos?.length ?? 0).toBe(0);
    expect(form.atencionModel().recetas?.length ?? 0).toBe(0);
    expect(form.atencionModel().cobros?.length ?? 0).toBe(0);
    expect(warningSpy).toHaveBeenCalledWith(
      'Vacunas',
      'No hay vacunas activas disponibles en Mantenedores.',
    );
    expect(warningSpy).toHaveBeenCalledWith(
      'Exámenes',
      'No hay exámenes activos disponibles en Mantenedores.',
    );
    expect(warningSpy).toHaveBeenCalledWith(
      'Procedimientos',
      'No hay procedimientos activos disponibles en Mantenedores.',
    );
    expect(warningSpy).toHaveBeenCalledWith(
      'Recetas',
      'No hay medicamentos activos disponibles en Mantenedores.',
    );
    expect(warningSpy).toHaveBeenCalledWith(
      'Cargos adicionales',
      'Registra un tipo de cargo adicional en Mantenedores.',
    );
  });

  it('actualiza el costo de cada insumo y su total en pesos al editar la cantidad', () => {
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    form.atencionModel.update((model) => ({
      ...model,
      insumos: [{ cantidad: 1, costoUnitario: 2500 }, { cantidad: 1, costoUnitario: 300 }],
    }));
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const cantidad = host.querySelector<HTMLInputElement>('input[title="Cantidad"]')!;
    cantidad.value = '2';
    cantidad.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.textContent).toMatch(/Costo total:\s*\$\s*5\.000/);
    expect(host.textContent).toMatch(/Insumos\s*· Total:\s*\$\s*5\.300/);
    form.eliminarInsumoItem(0);
    fixture.detectChanges();
    expect(host.textContent).toMatch(/Insumos\s*· Total:\s*\$\s*300/);
  });

  it('muestra subtotales y total de procedimientos en pesos al cambiar la cantidad', () => {
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    form.atencionModel.update((model) => ({
      ...model,
      ficha_Id: '1',
      procedimientos: [
        { cantidad: 1, precioUnitario: 18000, subtotal: 18000 },
        { cantidad: 1, precioUnitario: 38000, subtotal: 38000 },
      ],
    }));
    fixture.detectChanges();
    form.actualizarProcedimientoCantidad(0, '2');
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector<HTMLInputElement>('.items-grid-procedimiento input[title="Subtotal"]')?.value)
      .toMatch(/^\$\s*36\.000$/);
    expect(host.textContent).toMatch(/Procedimientos · Total:\s*\$\s*74\.000/);
    const precio = host.querySelector<HTMLInputElement>('.items-grid-procedimiento input[title="Precio Unitario"]')!;
    expect(precio.value).toMatch(/^\$\s*18\.000$/);
    precio.focus();
    fixture.detectChanges();
    expect(precio.value).toBe('18000');
    precio.value = '19500';
    precio.dispatchEvent(new Event('input'));
    precio.blur();
    fixture.detectChanges();
    expect(precio.value).toMatch(/^\$\s*19\.500$/);
    expect(host.textContent).toMatch(/Procedimientos · Total:\s*\$\s*77\.000/);
  });

  it('conserva la receta y cobra únicamente la entrega confirmada', () => {
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    TestBed.inject(HttpTestingController).expectOne(req => req.url.includes('/medicamento?')).flush({
      data: [
        { _id: 'med-1', nombre: 'Medicamento test', precio: 0 },
      ],
    });
    form.atencionModel.update(model => ({ ...model, ficha_Id: '1' }));
    form.agregarRecetaItem();
    form.actualizarRecetaTexto(0, 'dosis', 'Indicación de prueba');
    form.actualizarRecetaNumero(0, 'cantidad', '10');
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const entrega = host.querySelector<HTMLInputElement>('.entrega-receta input')!;
    expect(entrega.checked).toBe(false);
    expect(host.querySelector('.items-grid-receta input[title="Precio Unitario"]')).toBeNull();
    entrega.click();
    fixture.detectChanges();
    const precio = host.querySelector<HTMLInputElement>('.items-grid-receta input[title="Precio Unitario"]')!;
    precio.focus();
    fixture.detectChanges();
    precio.value = '3000';
    precio.dispatchEvent(new Event('input'));
    precio.blur();
    form.actualizarRecetaNumero(0, 'cantidadEntregada', '4');
    fixture.detectChanges();
    expect(precio.value).toMatch(/^\$\s*3\.000$/);
    expect(host.textContent).toMatch(/Recetas · Total:\s*\$\s*12\.000/);
    expect(form.resumenCobroCalculado().total).toBe(12000);
    expect(form.atencionModel().recetas?.[0].cantidad).toBe(10);
    form.actualizarRecetaNumero(0, 'cantidadEntregada', '11');
    expect(form.entregaInvalida(form.atencionModel().recetas![0])).toBe(true);
    entrega.click();
    fixture.detectChanges();
    expect(form.resumenCobroCalculado().total).toBe(0);
    expect(host.textContent).toMatch(/Recetas · Total:\s*\$\s*0\b/);
    const receta = form.atencionModel().recetas?.[0];
    expect(receta?.cantidad).toBe(10);
    expect(receta?.cantidadEntregada).toBeNull();
    expect(receta?.dosis).toBe('Indicación de prueba');
    expect(receta?.subtotal).toBe(0);
  });

  it('distingue recetas históricas cobradas de recetas sin entrega al leer una atención', async () => {
    const result = firstValueFrom(TestBed.inject(AtencionesService).obtenerPorId('prueba'));
    TestBed.inject(HttpTestingController).expectOne(req => req.url.endsWith('/atencion/prueba')).flush({
      data: { recetas: [
        { cantidad: 10, subtotal: 30000 },
        { cantidad: 10, cantidadEntregada: null, subtotal: 0 },
      ] },
    });
    expect((await result)?.recetas?.map(r => [r.cantidadEntregada, r.subtotal]))
      .toEqual([[10, 30000], [null, 0]]);
  });

  it('propaga el error backend al crear una atención inválida', async () => {
    const request = firstValueFrom(TestBed.inject(AtencionesService).crear({ ficha_Id: 'f-1' }));
    TestBed.inject(HttpTestingController).expectOne(req => req.url.endsWith('/atencion')).flush({
      error: true,
      data: null,
      codigo: 400,
      mensaje: 'Selecciona un tipo de atención activo de la empresa',
    });

    let error: unknown;
    try {
      await request;
    } catch (caught) {
      error = caught;
    }

    expect(error instanceof Error ? error.message : '').toContain('Selecciona un tipo de atención activo de la empresa');
  });

  it('propaga el error backend al actualizar una atención inválida', async () => {
    const request = firstValueFrom(TestBed.inject(AtencionesService).actualizar('at-1', { ficha_Id: 'f-1' }));
    TestBed.inject(HttpTestingController).expectOne(req => req.url.endsWith('/atencion/at-1')).flush({
      error: true,
      data: null,
      codigo: 400,
      mensaje: 'Selecciona un tipo de atención activo de la empresa',
    });

    let error: unknown;
    try {
      await request;
    } catch (caught) {
      error = caught;
    }

    expect(error instanceof Error ? error.message : '').toContain('Selecciona un tipo de atención activo de la empresa');
  });

  it('muestra la suma de exámenes en el encabezado y la actualiza al quitar uno', () => {
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    form.atencionModel.update((model) => ({
      ...model,
      examenes: [{ precio: 10000 }, { precio: 3500 }, { precio: 0 }],
    }));
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const titulo = Array.from(host.querySelectorAll('mat-panel-title')).find((element) =>
      element.textContent.includes('Exámenes'),
    );
    expect(titulo?.textContent).toMatch(/Total:\s*\$\s*13\.500/);
    form.eliminarExamenItem(0);
    fixture.detectChanges();
    expect(titulo?.textContent).toMatch(/Total:\s*\$\s*3\.500/);
  });

  it('muestra la suma de vacunas en el encabezado y la actualiza al quitar una', () => {
    const fixture = TestBed.createComponent(AtencionForm);
    const form = fixture.componentInstance;
    form.atencionModel.update((model) => ({
      ...model,
      vacunas: [{ costo: 10000 }, { costo: 3500 }, { costo: 0 }],
    }));
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const titulo = Array.from(host.querySelectorAll('mat-panel-title')).find((element) =>
      element.textContent?.includes('Vacunas'),
    );
    expect(titulo?.textContent).toMatch(/Total:\s*\$\s*13\.500/);
    form.eliminarVacunaItem(0);
    fixture.detectChanges();
    expect(titulo?.textContent).toMatch(/Total:\s*\$\s*3\.500/);
  });
});
