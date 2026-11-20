import { Component, EventEmitter, ViewChild, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';

import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';
import { ITutor } from '@features/veterinaria/tutores/tutoresInterface';
import { TutoresForm } from '@features/veterinaria/tutores/tutores-form/agrega-modifica/tutores-form';

@Component({
  selector: 'app-tutores-stepper',
  standalone: true,
  imports: [MatStepperModule, TutoresForm, TituloComponentePopup],
  template: `<app-TituloComponentePopup
      [titulo]="modo === 'agregar' ? 'Agregar Tutor' : 'Editar Tutor'"
    />
    <mat-stepper linear orientation="horizontal" #stepper>
      <mat-step label="Datos del tutor">
        <app-tutores-form
          [data]="data"
          (formCompleted)="onTutorFormCompleted($event)"
          (cancelarForm)="onCancelarForm()"
        />
      </mat-step>
    </mat-stepper>`,
})
export default class TutorezStepper {
  tutorGuardado = new EventEmitter<ITutor>();

  @ViewChild('stepper') stepper!: MatStepper;

  private readonly dialogRef = inject(MatDialogRef<TutorezStepper>);
  readonly data = inject(MAT_DIALOG_DATA) as {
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
  };

  modo = this.data.modo;

  onCancelarForm() {
    this.dialogRef.close('cancel');
  }

  onTutorFormCompleted(tutor: ITutor) {
    this.tutorGuardado.emit(tutor);
    this.dialogRef.close(tutor);
  }
}
