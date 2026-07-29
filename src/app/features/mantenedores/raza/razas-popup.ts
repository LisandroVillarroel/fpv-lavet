import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';
import { RazaForm } from './raza-form';

@Component({
  selector: 'app-razas-popup',
  standalone: true,
  imports: [RazaForm, TituloComponentePopup],
  template: `
    <app-TituloComponentePopup
      [titulo]="data?.modo === 'agregar' ? 'Agregar Raza' : 'Editar Raza'"
    />
    <app-raza-form [data]="data" />
  `,
})
export class RazasPopupComponent {
  readonly dialogRef = inject(MatDialogRef<RazasPopupComponent>);
  readonly data = inject(MAT_DIALOG_DATA);
}
