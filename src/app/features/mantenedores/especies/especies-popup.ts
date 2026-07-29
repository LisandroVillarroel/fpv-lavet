import { Component, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';
import { EspecieForm } from './especie-form';

@Component({
  selector: 'app-especies-popup',
  standalone: true,
  imports: [EspecieForm, TituloComponentePopup],
  template: `
    <app-TituloComponentePopup
      [titulo]="data?.modo === 'agregar' ? 'Agregar Especie' : 'Editar Especie'"
    />
    <app-especie-form [data]="data" />
  `,
})
export class EspeciesPopupComponent {
  dialogRef = inject(MatDialogRef<EspeciesPopupComponent>);
  data = inject(MAT_DIALOG_DATA);
}
