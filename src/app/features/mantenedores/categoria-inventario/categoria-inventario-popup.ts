import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';

import { CategoriaInventarioForm } from './categoria-inventario-form';

@Component({
  selector: 'app-categoria-inventario-popup',
  standalone: true,
  imports: [CategoriaInventarioForm, TituloComponentePopup],
  template: `
    <app-TituloComponentePopup
      [titulo]="data?._id ? 'Editar Categoría de Producto' : 'Agregar Categoría de Producto'"
    />
    <app-categoria-inventario-form [data]="data" />
  `,
})
export class CategoriaInventarioPopupComponent {
  readonly dialogRef = inject(MatDialogRef<CategoriaInventarioPopupComponent>);
  readonly data = inject(MAT_DIALOG_DATA);
}
