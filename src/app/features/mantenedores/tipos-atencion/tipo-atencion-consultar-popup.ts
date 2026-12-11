import { Component, Inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';

import { ITipoAtencion } from './tipo-atencion.interface';

@Component({
  selector: 'app-tipo-atencion-consultar-popup',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatListModule, CurrencyPipe],
  template: `
    <h2 mat-dialog-title>Consultar tipo de atención</h2>
    <mat-dialog-content>
      <mat-list>
        <mat-list-item><strong>Nombre:</strong>&nbsp;{{ data.nombre }}</mat-list-item>
        <mat-list-item><strong>Tarifa base:</strong>&nbsp;{{ data.tarifaBase ?? 0 | currency: 'CLP' : 'symbol-narrow' : '1.0-0' }}</mat-list-item>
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
export class TipoAtencionConsultarPopupComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) readonly data: ITipoAtencion,
    private readonly dialogRef: MatDialogRef<TipoAtencionConsultarPopupComponent>,
  ) {}

  cerrar(): void {
    this.dialogRef.close();
  }
}
