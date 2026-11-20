import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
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
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';
import { NotificacioAlertnService } from '@app/shared/servicios/notificacionAlert';
import { ITipoCatalogoClinico } from './tipo-catalogo-clinico.interface';
import { TipoCatalogoClinicoService } from './tipo-catalogo-clinico.service';

@Component({
  selector: 'app-tipo-catalogo-clinico-list',
  standalone: true,
  templateUrl: './tipo-catalogo-clinico-list.html',
  styleUrls: ['./tipo-catalogo-clinico-list.scss'],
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
})
export default class TipoCatalogoClinicoList implements OnInit {
  private readonly storage = inject(StorageService);
  private readonly service = inject(TipoCatalogoClinicoService);
  private readonly dialog = inject(MatDialog);
  private readonly notification = inject(NotificacioAlertnService);
  readonly empresaId =
    this.storage.get<loginInterface>('sesion-lavet')?.user?.empresa?.empresaId || '';
  readonly columnas = ['index', 'codigo', 'nombre', 'descripcion', 'estado', 'acciones'];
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
      .open(TipoCatalogoClinicoForm, {
        width: '600px',
        data: { empresa_Id: this.empresaId },
        panelClass: 'full-screen-modal',
      })
      .afterClosed()
      .subscribe((ok) => ok && this.cargar());
  }
  editar(item: ITipoCatalogoClinico): void {
    this.dialog
      .open(TipoCatalogoClinicoForm, {
        width: '600px',
        data: item,
        panelClass: 'full-screen-modal',
      })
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
    TituloComponentePopup,
  ],
  template: `
    <app-TituloComponentePopup [titulo]="data._id ? 'Editar tipo de catálogo clínico' : 'Nuevo tipo de catálogo clínico'" />

    <form (ngSubmit)="guardar()" class="formulario-tipo-catalogo">
      <mat-form-field appearance="outline" class="w-100">
        <mat-label>Código</mat-label>
        <input matInput [(ngModel)]="form.codigo" name="codigo" required placeholder="Código" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-100">
        <mat-label>Nombre</mat-label>
        <input matInput [(ngModel)]="form.nombre" name="nombre" required placeholder="Nombre" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-100 full-span">
        <mat-label>Descripción</mat-label>
        <textarea
          matInput
          rows="3"
          [(ngModel)]="form.descripcion"
          name="descripcion"
          placeholder="Descripción"
        ></textarea>
      </mat-form-field>

      <mat-dialog-actions align="end" class="dialog-actions-fixed">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button
          mat-flat-button
          color="primary"
          type="submit"
          [disabled]="!form.codigo || !form.nombre"
        >
          Guardar
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [
    `
      .formulario-tipo-catalogo {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
        padding: 1.5rem 1rem 0.5rem;
      }
      .formulario-tipo-catalogo mat-dialog-actions {
        margin: 0;
        padding-top: 0.5rem;
      }
      .w-100 {
        width: 100%;
      }
    `,
  ],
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
