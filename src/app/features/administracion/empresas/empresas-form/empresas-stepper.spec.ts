import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatStepperModule } from '@angular/material/stepper';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { StorageService } from '@core/guards/storage.service';
import { EmpresasForm } from './agrega-modifica/empresas-form';
import { EmpresasService } from '@features/administracion/empresas/empresas.service';
import { Empresa, EstadoTablasEmpresa } from '@features/administracion/empresas/empresasInterface';
import EmpresasStepper from './empresas-stepper';

@Component({
  selector: 'app-TituloComponentePopup',
  standalone: true,
  template: '',
})
class TituloComponentePopupStub {
  @Input() titulo = '';
}

@Component({
  selector: 'app-empresas-form',
  standalone: true,
  template: '',
})
class EmpresasFormStub {
  @Input() data:
    | {
        modo: 'agregar' | 'editar';
        empresa?: { _id?: string; tipoEmpresa?: string };
      }
    | undefined;

  @Output() formCompleted = new EventEmitter<unknown>();
  @Output() cancelarForm = new EventEmitter<void>();
  @Output() avanzarPermisos = new EventEmitter<void>();

  tipoEmpresaValue = 'Veterinaria';
  formInvalid = false;

  readonly empresaForm = {
    tipoEmpresa: () => ({
      value: () => this.tipoEmpresaValue,
    }),
  };

  isFormInvalid = () => this.formInvalid;
}

@Component({
  selector: 'app-empresas-permisos-menu',
  standalone: true,
  template: '',
})
class EmpresasPermisosMenuStub {
  @Input() modo: 'agregar' | 'editar' = 'agregar';
  @Input() empresa: unknown;
}

describe('EmpresasStepper', () => {
  let component: EmpresasStepper;
  let fixture: ComponentFixture<EmpresasStepper>;

  beforeEach(async () => {
    TestBed.overrideComponent(EmpresasStepper, {
      set: {
        imports: [
          MatStepperModule,
          EmpresasFormStub,
          EmpresasPermisosMenuStub,
          TituloComponentePopupStub,
        ],
      },
    });

    await TestBed.configureTestingModule({
      imports: [EmpresasStepper],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            modo: 'editar',
            empresa: {
              _id: 'empresa-1',
              tipoEmpresa: 'Veterinaria',
            },
          },
        },
        {
          provide: MatDialogRef,
          useValue: {
            close: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EmpresasStepper);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('permite avanzar al paso de permisos cuando la empresa editada ya fue guardada', () => {
    const formStub = fixture.debugElement.query(By.directive(EmpresasFormStub))
      .componentInstance as EmpresasFormStub;

    expect(component.canAdvanceToPermisos(formStub as never)).toBe(true);

    component.stepper.next();
    fixture.detectChanges();

    expect(component.stepper.selectedIndex).toBe(1);
  });

  it('bloquea el avance si el tipo de empresa cambió y aún falta guardar', () => {
    const formStub = fixture.debugElement.query(By.directive(EmpresasFormStub))
      .componentInstance as EmpresasFormStub;

    formStub.tipoEmpresaValue = 'Laboratorio';
    fixture.detectChanges();

    expect(component.canAdvanceToPermisos(formStub as never)).toBe(false);
  });
});

describe('EmpresasForm - copia selectiva de tablas en edición', () => {
  let fixture: ComponentFixture<EmpresasForm>;
  let component: EmpresasForm;
  const estadoInicial: EstadoTablasEmpresa = {
    categorias: false,
    examenes: false,
    especies: true,
    razas: true,
    rolesVeterinario: false,
    tiposVeterinario: true,
    medicamentos: false,
    procedimientos: false,
    tiposAtencion: false,
    tiposCatalogoClinico: false,
    catalogosClinicos: false,
    cargosAdicionales: false,
    vacunas: false,
    esquemasVacunas: false,
  };
  const empresaMock: Empresa = {
    _id: '69dda91034ad6e002d043b60',
    rutEmpresa: '76.396.417-5',
    razonSocial: 'Sidetec',
    nombreFantasia: 'Sidetec',
    direccion: 'direccion',
    region: 'Región Metropolitana de Santiago',
    comuna: 'Pedro Aguirre Cerda',
    telefono: '+56961702896',
    emailEmpresa: 'contacto@sidetec.cl',
    contacto: {
      nombreContacto: 'Contacto',
      emailContacto: 'contacto@sidetec.cl',
      telefonoContacto: '+56987654321',
    },
    tipoEmpresa: 'Veterinaria',
    MenuItem: [],
    estadoEmpresa: 'Activo',
  };

  let obtenerEstadoTablasEmpresaMock: ReturnType<typeof vi.fn>;
  let agregarModificarEmpresaMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    obtenerEstadoTablasEmpresaMock = vi.fn().mockReturnValue(of(estadoInicial));
    agregarModificarEmpresaMock = vi.fn().mockImplementation((payload: Empresa) => of(payload));

    await TestBed.configureTestingModule({
      imports: [EmpresasForm],
      providers: [
        {
          provide: EmpresasService,
          useValue: {
            obtenerRegionesComunas: () =>
              of([
                {
                  region: 'Región Metropolitana de Santiago',
                  comuna: [{ sigla: 'PAC', descripcion: 'Pedro Aguirre Cerda' }],
                },
              ]),
            obtenerEstadoTablasEmpresa: obtenerEstadoTablasEmpresaMock,
            agregarModificarEmpresa: agregarModificarEmpresaMock,
          },
        },
        {
          provide: StorageService,
          useValue: {
            get: () => ({ user: { empresa: { nombreFantasia: 'Sidetec' } } }),
          },
        },
        {
          provide: NotificacioAlertnService,
          useValue: {
            confirmacion: vi.fn().mockResolvedValue(true),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EmpresasForm);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', { modo: 'editar', empresa: empresaMock });
    fixture.detectChanges();
  });

  it('muestra todas las tablas marcando y deshabilitando solo las que ya tienen datos', () => {
    const checkboxes = fixture.debugElement.queryAll(By.directive(MatCheckbox));

    expect(obtenerEstadoTablasEmpresaMock).toHaveBeenCalledWith(empresaMock._id);
    expect(checkboxes.length).toBe(component.opcionesTablasClonables.length);

    const especiesIdx = component.opcionesTablasClonables.findIndex((t) => t.key === 'especies');
    const medicamentosIdx = component.opcionesTablasClonables.findIndex(
      (t) => t.key === 'medicamentos',
    );

    expect(checkboxes[especiesIdx].componentInstance.checked).toBe(true);
    expect(checkboxes[especiesIdx].componentInstance.disabled).toBe(true);
    expect(checkboxes[medicamentosIdx].componentInstance.checked).toBe(false);
    expect(checkboxes[medicamentosIdx].componentInstance.disabled).toBe(false);
  });

  it('selecciona dependencias requeridas y envía únicamente las tablas nuevas marcadas al guardar', async () => {
    component.onToggleTablaClonable('catalogosClinicos', true);
    component.onToggleTablaClonable('cargosAdicionales', true);
    component.onToggleTablaClonable('medicamentos', true);
    fixture.detectChanges();

    expect(component.esTablaMarcada('tiposCatalogoClinico')).toBe(true);
    expect(component.esTablaMarcada('catalogosClinicos')).toBe(true);

    await component.grabaEmpresa();

    expect(agregarModificarEmpresaMock).toHaveBeenCalledTimes(1);
    const payloadEnviado = agregarModificarEmpresaMock.mock.calls[0][0] as Empresa;
    expect(payloadEnviado.tablasACopiar).toEqual([
      'medicamentos',
      'tiposCatalogoClinico',
      'catalogosClinicos',
      'cargosAdicionales',
    ]);
  });

  it('no reenvía tipos ya cargados al copiar el catálogo clínico', async () => {
    component.estadoTablasEmpresa.set({
      ...estadoInicial,
      tiposCatalogoClinico: true,
      cargosAdicionales: true,
    });
    component.onToggleTablaClonable('catalogosClinicos', true);
    await component.grabaEmpresa();
    const payloadEnviado = agregarModificarEmpresaMock.mock.calls[0][0] as Empresa;
    expect(payloadEnviado.tablasACopiar).toEqual(['catalogosClinicos']);
  });
});
