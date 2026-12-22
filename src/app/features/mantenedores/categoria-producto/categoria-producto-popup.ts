import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';

import { CategoriaProductoForm } from './categoria-producto-form';

@Component({
  selector: 'app-categoria-producto-popup',
  standalone: true,
  imports: [CategoriaProductoForm, TituloComponentePopup],
  template: `
    <app-TituloComponentePopup
      [titulo]="data?._id ? 'Editar Categoría de Producto' : 'Agregar Categoría de Producto'"
    />
    <app-categoria-producto-form [data]="data" />
  `,
})
export class CategoriaProductoPopupComponent {
  readonly dialogRef = inject(MatDialogRef<CategoriaProductoPopupComponent>);
  readonly data = inject(MAT_DIALOG_DATA);
}
