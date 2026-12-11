import { registerLocaleData } from '@angular/common';
import localeEsCl from '@angular/common/locales/es-CL';
import { LOCALE_ID } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import AtencionForm from './atencion-form';
import { AtencionesService } from './atenciones.service';
import { firstValueFrom } from 'rxjs';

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
    form.seleccionarTipoAtencion('consulta');
    expect(form.resumenCobroCalculado().total).toBe(38500);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('.resumen-atencion')?.textContent).toMatch(/Total de la atención\s*\$\s*38\.500/);
    expect(host.querySelector('input[title="Pagado"], input[title="Descuento"]')).toBeNull();
    form.seleccionarTipoAtencion('control');
    expect(form.resumenCobroCalculado().total).toBe(23500);
  });

  it('ofrece solo extras al agregar un cargo y conserva las líneas históricas', () => {
    const form = TestBed.createComponent(AtencionForm).componentInstance;
    TestBed.inject(HttpTestingController).expectOne(req => req.url.includes('/tipo-cobro?')).flush({
      data: ['Consulta', 'Insumo', 'Medicamento', 'Procedimiento', 'Traslado'].map(nombre => ({ _id: nombre, nombre })),
    });
    form.atencionModel.update(model => ({ ...model, cobros: [{ tipo: 'Consulta', precioUnitario: 8000 }] }));
    form.agregarCobroItem();
    expect(form.cargosAdicionales().map(tipo => tipo.nombre)).toEqual(['Traslado']);
    expect(form.atencionModel().cobros?.map(item => item.tipo)).toEqual(['Consulta', 'Traslado']);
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

  it('muestra solo insumos tanto con tipo poblado como con tipo por ID', () => {
    const form = TestBed.createComponent(AtencionForm).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    const insumo = { _id: 'i', codigo: 'INSUMO', nombre: 'Insumo' };
    const motivo = { _id: 'm', codigo: 'MOTIVO_CONSULTA', nombre: 'Motivo' };
    http.expectOne((req) => req.url.endsWith('/catalogo-clinico')).flush({
      data: [
        { nombre: 'Catéter', tipoCatalogoClinico_Id: insumo },
        { nombre: 'Gasa', tipoCatalogoClinico_Id: insumo._id },
        { nombre: 'Consulta preventiva', tipoCatalogoClinico_Id: motivo },
      ],
    });
    expect(form.insumosCatalogo()).toEqual([]);
    http.expectOne((req) => req.url.endsWith('/tipo-catalogo-clinico')).flush({
      data: [insumo, motivo],
    });
    expect(form.insumosCatalogo().map((item) => item.nombre)).toEqual(['Catéter', 'Gasa']);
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
});
