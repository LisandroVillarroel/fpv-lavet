import { Component, EventEmitter, ViewChild, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';

import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';
import { IPropietario } from '@features/veterinaria/propietarios/propietariosInterface';
import { PropietariosForm } from '@features/veterinaria/propietarios/propietarios-form/agrega-modifica/propietarios-form';

@Component({
  selector: 'app-propietarios-stepper',
  standalone: true,
  imports: [MatStepperModule, PropietariosForm, TituloComponentePopup],
  template: `<app-TituloComponentePopup
      [titulo]="modo === 'agregar' ? 'Agregar Propietario' : 'Editar Propietario'"
    />
    <mat-stepper linear orientation="horizontal" #stepper>
      <mat-step label="Datos del propietario">
        <app-propietarios-form
          [data]="data"
          (formCompleted)="onPropietarioFormCompleted($event)"
          (cancelarForm)="onCancelarForm()"
        />
      </mat-step>
    </mat-stepper>`,
})
export default class PropietariosStepper {
  propietarioGuardado = new EventEmitter<IPropietario>();

  @ViewChild('stepper') stepper!: MatStepper;

  private readonly dialogRef = inject(MatDialogRef<PropietariosStepper>);
  readonly data = inject(MAT_DIALOG_DATA) as {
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
  };

  modo = this.data.modo;

  onCancelarForm() {
    this.dialogRef.close('cancel');
  }

  onPropietarioFormCompleted(propietario: IPropietario) {
    this.propietarioGuardado.emit(propietario);
    this.dialogRef.close(propietario);
  }
}
