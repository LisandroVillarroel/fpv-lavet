import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';

import { CategoriaForm } from './categoria-form';

@Component({
  selector: 'app-categorias-popup',
  standalone: true,
  imports: [CategoriaForm, TituloComponentePopup],
  template: `
    <app-TituloComponentePopup
      [titulo]="data?.modo === 'agregar' ? 'Agregar Categoría' : 'Editar Categoría'"
    />
    <app-categoria-form [data]="data" />
  `,
})
export class CategoriasPopupComponent {
  dialogRef = inject(MatDialogRef<CategoriasPopupComponent>);
  data = inject(MAT_DIALOG_DATA);
}
