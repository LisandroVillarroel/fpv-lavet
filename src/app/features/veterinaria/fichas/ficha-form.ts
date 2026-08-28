import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { form, required, FormField } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
  MatDialog,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';

import { loginInterface } from '@core/auth/loginInterface';
import { StorageService } from '@core/guards/storage.service';

import { EspeciesService } from '@features/mantenedores/especies/especies.service';
import { RazasService } from '@features/mantenedores/raza/razas.service';

import { IEspecie } from '@features/mantenedores/especies/especie.interface';
import { IRaza } from '@features/mantenedores/raza/raza.interface';
import { FichasService } from './fichas.service';
import { IFicha } from './ficha.interface';
import { PropietariosService } from '@features/veterinaria/propietarios/propietarios.service';
import { IPropietario } from '@features/veterinaria/propietarios/propietariosInterface';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';

@Component({
  selector: 'app-ficha-form',
  standalone: true,
  templateUrl: './ficha-form.html',
  styleUrls: ['./ficha-form.scss'],
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
    FormField,
    TituloComponentePopup,
  ],
})
export default class FichaForm {
  readonly dialogData = inject(MAT_DIALOG_DATA);
  readonly data = computed(() => this.dialogData || {});
  private readonly dialogRef = inject(MatDialogRef<FichaForm>);
  private readonly fichasService = inject(FichasService);
  private readonly propietariosService = inject(PropietariosService);
  private readonly especiesService = inject(EspeciesService);
  private readonly razasService = inject(RazasService);
  private readonly storage = inject(StorageService);
  private readonly dialog = inject(MatDialog);

  readonly empresaId = computed(() => this.data()?.empresaId || '');
  readonly propietarios = toSignal(this.propietariosService.obtenerPropietarios(this.empresaId()), {
    initialValue: [] as IPropietario[],
  });
  readonly especies = toSignal(this.especiesService.getAll(this.empresaId()), {
    initialValue: [] as IEspecie[],
  });
  readonly razas = toSignal(this.razasService.obtenerTodas(this.empresaId()), {
    initialValue: [] as IRaza[],
  });

  readonly isEditing = computed(() => !!this.data()?.ficha?._id);
  readonly guardando = signal(false);
  readonly propietarioBusqueda = signal('');

  readonly fichaModel = signal<IFicha>({
    propietario_Id: this.data()?.ficha?.propietario_Id || '',
    empresa_Id: this.empresaId(),
    nombre: this.data()?.ficha?.nombre || '',
    especie_Id: this.data()?.ficha?.especie_Id || '',
    raza_Id: this.data()?.ficha?.raza_Id || '',
    fechaNacimiento: this.normalizeDateForInput(this.data()?.ficha?.fechaNacimiento),
    genero: this.data()?.ficha?.genero || '',
    peso: this.data()?.ficha?.peso || 0,
    color: this.data()?.ficha?.color || '',
    observaciones: this.data()?.ficha?.observaciones || '',
    estado: 'Activo',
    usuarioCrea_id: this.obtenerUsuarioId(),
  });

  constructor() {
    effect(() => {
      const ficha = this.data()?.ficha;
      if (ficha) {
        this.fichaModel.set({
          propietario_Id: ficha.propietario_Id || '',
          empresa_Id: this.empresaId(),
          nombre: ficha.nombre || '',
          especie_Id: ficha.especie_Id || '',
          raza_Id: ficha.raza_Id || '',
          fechaNacimiento: this.normalizeDateForInput(ficha.fechaNacimiento),
          genero: ficha.genero || '',
          peso: ficha.peso || 0,
          color: ficha.color || '',
          observaciones: ficha.observaciones || '',
          estado: 'Activo',
          usuarioCrea_id: this.obtenerUsuarioId(),
        });
      }
    });
  }

  readonly fichaForm = form(this.fichaModel, (schema) => {
    required(schema.propietario_Id, { message: 'Propietario es requerido' });
    required(schema.nombre, { message: 'Nombre es requerido' });
    required(schema.especie_Id, { message: 'Especie es requerida' });
    required(schema.raza_Id, { message: 'Raza es requerida' });
  }) as any;

  readonly isFormInvalid = computed(() => !this.fichaForm().valid());
  readonly propietariosFiltrados = computed(() => {
    const termino = this.normalizeText(this.propietarioBusqueda());
    const lista = this.propietarios();

    if (!termino) {
      return lista;
    }

    return lista.filter((propietario) => {
      const nombreCompleto = [
        propietario.nombres,
        propietario.apellidoPaterno,
        propietario.apellidoMaterno,
      ]
        .filter(Boolean)
        .join(' ');

      return (
        this.normalizeText(nombreCompleto).includes(termino) ||
        this.normalizeText(propietario.rutUsuario).includes(termino)
      );
    });
  });

  private normalizeDateForInput(value?: string): string {
    effect(() => {
      const propietarioId = this.fichaModel().propietario_Id;
      const propietario = this.propietarios().find((item) => item._id === propietarioId);
      if (propietario) {
        this.propietarioBusqueda.set(this.formatPropietarioLabel(propietario));
      }
    });
    if (!value) {
      return '';
    }

    return value.includes('T') ? value.split('T')[0] : value;
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  onPropietarioInput(event: Event): void {
    if (this.isEditing()) {
      return;
    }

    const valor = (event.target as HTMLInputElement).value ?? '';
    this.propietarioBusqueda.set(valor);

    const seleccionado = this.propietarios().find(
      (item) => item._id === this.fichaModel().propietario_Id,
    );

    if (!seleccionado || this.formatPropietarioLabel(seleccionado) !== valor) {
      this.fichaModel.update((m) => ({ ...m, propietario_Id: '' }));
    }
  }

  onPropietarioSelected(event: MatAutocompleteSelectedEvent): void {
    const propietarioId = String(event.option.value ?? '');
    const propietario = this.propietarios().find((item) => item._id === propietarioId);

    this.fichaModel.update((m) => ({ ...m, propietario_Id: propietarioId }));
    if (propietario) {
      this.propietarioBusqueda.set(this.formatPropietarioLabel(propietario));
    }
  }

  private formatPropietarioLabel(propietario: IPropietario): string {
    const nombre = [propietario.nombres, propietario.apellidoPaterno, propietario.apellidoMaterno]
      .filter(Boolean)
      .join(' ');
    return `${nombre} - ${propietario.rutUsuario}`;
  }

  private normalizeText(value: string): string {
    return (value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  guardar() {
    if (this.isFormInvalid() || this.guardando()) return;

    this.guardando.set(true);
    const { _id, fechaHora_Crea, fechaHora_Modifica, usuarioModifica_id, ...payload } =
      this.fichaModel();

    if (this.isEditing()) {
      payload.propietario_Id = this.data()?.ficha?.propietario_Id || payload.propietario_Id;
      this.fichasService.actualizar(this.data()?.ficha?._id || '', payload).subscribe({
        next: (ficha) => {
          this.guardando.set(false);
          this.dialogRef.close(ficha);
        },
        error: () => {
          this.guardando.set(false);
        },
      });
      return;
    }

    this.fichasService.crear(payload).subscribe({
      next: (ficha) => {
        this.guardando.set(false);
        this.dialogRef.close(ficha);
      },
      error: () => {
        this.guardando.set(false);
      },
    });
  }

  cancelar() {
    this.dialogRef.close();
  }

  agregarPropietario() {
    import('@features/veterinaria/propietarios/propietarios-form/propietarios-stepper').then(
      (m) => {
        const dialogRef = this.dialog.open(m.default, {
          maxWidth: '98vw',
          maxHeight: '98vh',
          height: '95%',
          width: '80%',
          position: { top: '2%' },
          panelClass: 'full-screen-modal',
          data: {
            modo: 'agregar',
            empresaId: this.empresaId(),
            usuarioLogueado: this.storage.get<loginInterface>('sesion-lavet')?.user,
            tipoUsuarioForzado: 'Propietario',
          },
        });

        dialogRef.afterClosed().subscribe((result) => {
          if (result) {
            this.propietariosService
              .obtenerPropietarios(this.empresaId())
              .subscribe((propietarios) => {
                const newPropId = result._id;
                this.fichaModel.update((m) => ({ ...m, propietario_Id: newPropId }));
                setTimeout(() => location.reload(), 500);
              });
          }
        });
      },
    );
  }
}
