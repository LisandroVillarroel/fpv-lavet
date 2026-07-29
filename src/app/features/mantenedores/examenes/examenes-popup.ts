import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';

import { ExamenForm } from './examen-form';

@Component({
  selector: 'app-examenes-popup',
  standalone: true,
  imports: [ExamenForm, TituloComponentePopup],
  template: `
    <app-TituloComponentePopup
      [titulo]="data?.modo === 'agregar' ? 'Agregar Examen' : 'Editar Examen'"
    />
    <app-examen-form [data]="data" />
  `,
})
export class ExamenesPopupComponent {
  dialogRef = inject(MatDialogRef<ExamenesPopupComponent>);
  data = inject(MAT_DIALOG_DATA);
}
