import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';
import { TituloComponente } from '@shared/ui/tituloComponente';
import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { ITipoCatalogoClinico } from './tipo-catalogo-clinico.interface';
import { TipoCatalogoClinicoService } from './tipo-catalogo-clinico.service';

@Component({
  selector: 'app-tipo-catalogo-clinico-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    TituloComponente,
  ],
  template: `<app-TituloComponente [titulo]="'TIPOS DE CATÁLOGO CLÍNICO'" />
    <section>
      <mat-form-field class="inputBuscar"
        ><mat-icon matPrefix>search</mat-icon
        ><input matInput placeholder="Buscar" title="Buscar" (input)="filtrar($event)"
      /></mat-form-field>
      <table mat-table [dataSource]="dataSource()">
        <ng-container matColumnDef="codigo"
          ><th mat-header-cell *matHeaderCellDef>CÓDIGO</th>
          <td mat-cell *matCellDef="let item">{{ item.codigo }}</td></ng-container
        ><ng-container matColumnDef="nombre"
          ><th mat-header-cell *matHeaderCellDef>NOMBRE</th>
          <td mat-cell *matCellDef="let item">{{ item.nombre }}</td></ng-container
        ><ng-container matColumnDef="descripcion"
          ><th mat-header-cell *matHeaderCellDef>DESCRIPCIÓN</th>
          <td mat-cell *matCellDef="let item">{{ item.descripcion || '-' }}</td></ng-container
        ><ng-container matColumnDef="estado"
          ><th mat-header-cell *matHeaderCellDef>ESTADO</th>
          <td mat-cell *matCellDef="let item">{{ item.estado }}</td></ng-container
        ><ng-container matColumnDef="acciones"
          ><th mat-header-cell *matHeaderCellDef>
            <button mat-icon-button class="nuevo" matTooltip="Agregar" (click)="nuevo()">
              <mat-icon>add</mat-icon>
            </button>
          </th>
          <td mat-cell *matCellDef="let item">
            <button mat-icon-button matTooltip="Editar" (click)="editar(item)">
              <mat-icon>edit</mat-icon></button
            ><button mat-icon-button matTooltip="Eliminar" (click)="eliminar(item)">
              <mat-icon>delete</mat-icon>
            </button>
          </td></ng-container
        >
        <tr mat-header-row *matHeaderRowDef="columnas"></tr>
        <tr mat-row *matRowDef="let row; columns: columnas"></tr>
      </table>
    </section>`,
  styles: [
    `
      section {
        padding: 0 1rem;
      }
      table {
        width: 100%;
      }
      .inputBuscar {
        width: 100%;
      }
    `,
  ],
})
export default class TipoCatalogoClinicoList implements OnInit {
  private readonly storage = inject(StorageService);
  private readonly service = inject(TipoCatalogoClinicoService);
  private readonly dialog = inject(MatDialog);
  private readonly notification = inject(NotificacioAlertnService);
  readonly empresaId =
    this.storage.get<loginInterface>('sesion-lavet')?.user?.empresa?.empresaId || '';
  readonly columnas = ['codigo', 'nombre', 'descripcion', 'estado', 'acciones'];
  readonly registros = signal<ITipoCatalogoClinico[]>([]);
  readonly dataSource = computed(
    () => new MatTableDataSource<ITipoCatalogoClinico>(this.registros()),
  );
  ngOnInit(): void {
    this.cargar();
  }
  cargar(): void {
    if (this.empresaId)
      this.service.getAll(this.empresaId).subscribe((items) => this.registros.set(items));
  }
  filtrar(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    this.dataSource().filter = value;
  }
  nuevo(): void {
    this.dialog
      .open(TipoCatalogoClinicoForm, { width: '600px', data: { empresa_Id: this.empresaId } })
      .afterClosed()
      .subscribe((ok) => ok && this.cargar());
  }
  editar(item: ITipoCatalogoClinico): void {
    this.dialog
      .open(TipoCatalogoClinicoForm, { width: '600px', data: item })
      .afterClosed()
      .subscribe((ok) => ok && this.cargar());
  }
  async eliminar(item: ITipoCatalogoClinico): Promise<void> {
    if (
      !item._id ||
      !(await this.notification.confirmacionSelectiva(
        'TIPO DE CATÁLOGO',
        '¿Eliminar este tipo?',
        'Eliminar',
        'Cancelar',
      ))
    )
      return;
    this.service.remove(item._id).subscribe(() => this.cargar());
  }
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `<h2 mat-dialog-title>{{ data._id ? 'Editar' : 'Nuevo' }} tipo de catálogo clínico</h2>
    <mat-dialog-content
      ><mat-form-field
        ><mat-label>Código</mat-label
        ><input matInput [(ngModel)]="form.codigo" required /></mat-form-field
      ><mat-form-field
        ><mat-label>Nombre</mat-label
        ><input matInput [(ngModel)]="form.nombre" required /></mat-form-field
      ><mat-form-field
        ><mat-label>Descripción</mat-label
        ><textarea
          matInput
          rows="3"
          [(ngModel)]="form.descripcion"
        ></textarea></mat-form-field></mat-dialog-content
    ><mat-dialog-actions align="end"
      ><button mat-button mat-dialog-close>Cancelar</button
      ><button
        mat-flat-button
        color="primary"
        (click)="guardar()"
        [disabled]="!form.codigo || !form.nombre"
      >
        Guardar
      </button></mat-dialog-actions
    >`,
})
class TipoCatalogoClinicoForm {
  private readonly service = inject(TipoCatalogoClinicoService);
  private readonly dialogRef = inject(MatDialogRef<TipoCatalogoClinicoForm>);
  readonly data = inject<Partial<ITipoCatalogoClinico>>(MAT_DIALOG_DATA);
  readonly form: Partial<ITipoCatalogoClinico> = { ...this.data };
  guardar(): void {
    const request = this.data._id
      ? this.service.update(this.data._id, this.form)
      : this.service.create(this.form);
    request.subscribe(() => this.dialogRef.close(true));
  }
}
