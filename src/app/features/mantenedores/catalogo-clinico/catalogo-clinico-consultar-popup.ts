import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';

import { ICatalogoClinico } from './catalogo-clinico.interface';

@Component({
  selector: 'app-catalogo-clinico-consultar-popup',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatListModule],
  template: `
    <h2 mat-dialog-title>Consultar catálogo clínico</h2>
    <mat-dialog-content>
      <mat-list>
        <mat-list-item><strong>Tipo:</strong>&nbsp;{{ nombreTipo }}</mat-list-item>
        <mat-list-item><strong>Código:</strong>&nbsp;{{ data.codigo }}</mat-list-item>
        <mat-list-item><strong>Nombre:</strong>&nbsp;{{ data.nombre }}</mat-list-item>
        <mat-list-item><strong>Precio:</strong>&nbsp;{{ data.precio ?? 0 }}</mat-list-item>
        <mat-list-item
          ><strong>Descripción:</strong>&nbsp;{{
            data.descripcion || 'No informado'
          }}</mat-list-item
        >
        <mat-list-item><strong>Estado:</strong>&nbsp;{{ data.estado }}</mat-list-item>
      </mat-list>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-raised-button color="primary" (click)="cerrar()">Cerrar</button>
    </mat-dialog-actions>
  `,
})
export class CatalogoClinicoConsultarPopupComponent {
  readonly dialogRef = inject(MatDialogRef<CatalogoClinicoConsultarPopupComponent>);
  readonly data = inject<ICatalogoClinico>(MAT_DIALOG_DATA);

  get nombreTipo(): string {
    const tipo = this.data.tipoCatalogoClinico_Id;
    return typeof tipo === 'string' ? tipo : (tipo?.nombre ?? '');
  }

  cerrar(): void {
    this.dialogRef.close();
  }
}
