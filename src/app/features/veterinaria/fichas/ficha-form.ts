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
import { TutoresService } from '@features/veterinaria/tutores/tutores.service';
import { ITutor } from '@features/veterinaria/tutores/tutoresInterface';
import TituloComponentePopup from '@shared/ui/tituloComponentePopup';

type IFichaFormModel = Omit<IFicha, 'fechaNacimiento' | 'genero' | 'peso' | 'color' | 'observaciones'> & {
  fechaNacimiento: string;
  genero: string;
  peso: number;
  color: string;
  observaciones: string;
};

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
  private readonly tutoresService = inject(TutoresService);
  private readonly especiesService = inject(EspeciesService);
  private readonly razasService = inject(RazasService);
  private readonly storage = inject(StorageService);
  private readonly dialog = inject(MatDialog);

  readonly empresaId = computed(() => this.data()?.empresaId || '');
  readonly tutores = toSignal(this.tutoresService.obtenerTutores(this.empresaId()), {
    initialValue: [] as ITutor[],
  });
  readonly especies = toSignal(this.especiesService.getAll(this.empresaId()), {
    initialValue: [] as IEspecie[],
  });
  readonly razas = toSignal(this.razasService.obtenerTodas(this.empresaId()), {
    initialValue: [] as IRaza[],
  });

  readonly isEditing = computed(() => !!this.data()?.ficha?._id);
  readonly guardando = signal(false);
  readonly tutorBusqueda = signal('');

  readonly fichaModel = signal<IFichaFormModel>({
    tutor_Id: this.data()?.ficha?.tutor_Id || '',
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
          tutor_Id: ficha.tutor_Id || '',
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

    effect(() => {
      const tutorId = this.fichaModel().tutor_Id;
      const tutor = this.tutores().find((item) => item._id === tutorId);

      if (tutor) {
        this.tutorBusqueda.set(this.formatTutorLabel(tutor));
      }
    });
  }

  readonly fichaForm = form(this.fichaModel, (schema) => {
    required(schema.tutor_Id, { message: 'Tutor es requerido' });
    required(schema.nombre, { message: 'Nombre es requerido' });
    required(schema.especie_Id, { message: 'Especie es requerida' });
    required(schema.raza_Id, { message: 'Raza es requerida' });
  });

  readonly isFormInvalid = computed(() => !this.fichaForm().valid());
  readonly tutoresFiltrados = computed(() => {
    const termino = this.normalizeText(this.tutorBusqueda());
    const terminoRut = this.normalizeRut(this.tutorBusqueda());
    const lista = this.tutores();

    if (!termino) {
      return [];
    }

    return lista.filter((tutor) => {
      const nombreCompleto = [tutor.nombres, tutor.apellidoPaterno, tutor.apellidoMaterno]
        .filter(Boolean)
        .join(' ');

      return (
        this.normalizeText(nombreCompleto).includes(termino) ||
        this.normalizeText(tutor.rutUsuario).includes(termino) ||
        this.normalizeText(tutor.usuario).includes(termino) ||
        this.normalizeRut(tutor.rutUsuario).includes(terminoRut)
      );
    });
  });

  private normalizeDateForInput(value?: string): string {
    if (!value) {
      return '';
    }

    return value.includes('T') ? value.split('T')[0] : value;
  }

  obtenerUsuarioId(): string {
    const sesion = this.storage.get<loginInterface>('sesion-lavet');
    return sesion?.user?._id || '';
  }

  onTutorInput(event: Event): void {
    if (this.isEditing()) {
      return;
    }

    const valor = (event.target as HTMLInputElement).value ?? '';
    this.tutorBusqueda.set(valor);
    const valorNormalizado = this.normalizeText(valor);
    const valorRut = this.normalizeRut(valor);
    const tutorExacto = this.tutores().find((item) => {
      const nombre = [item.nombres, item.apellidoPaterno, item.apellidoMaterno]
        .filter(Boolean)
        .join(' ');

      return (
        this.normalizeRut(item.rutUsuario) === valorRut ||
        this.normalizeText(item.usuario) === valorNormalizado ||
        this.normalizeText(nombre) === valorNormalizado
      );
    });

    if (tutorExacto?._id) {
      const tutorId = tutorExacto._id;
      this.fichaModel.update((m) => ({ ...m, tutor_Id: tutorId }));
      this.tutorBusqueda.set(this.formatTutorLabel(tutorExacto));
      return;
    }

    const seleccionado = this.tutores().find((item) => item._id === this.fichaModel().tutor_Id);

    if (!seleccionado || this.formatTutorLabel(seleccionado) !== valor) {
      this.fichaModel.update((m) => ({ ...m, tutor_Id: '' }));
    }
  }

  onTutorSelected(event: MatAutocompleteSelectedEvent): void {
    const tutorId = String(event.option.value ?? '');
    const tutor = this.tutores().find((item) => item._id === tutorId);

    this.fichaModel.update((m) => ({ ...m, tutor_Id: tutorId }));
    if (tutor) {
      this.tutorBusqueda.set(this.formatTutorLabel(tutor));
    }
  }

  private formatTutorLabel(tutor: ITutor): string {
    const nombre = [tutor.nombres, tutor.apellidoPaterno, tutor.apellidoMaterno]
      .filter(Boolean)
      .join(' ');
    return `${nombre} - ${tutor.rutUsuario}`;
  }

  private normalizeText(value: string): string {
    return (value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  private normalizeRut(value: string): string {
    return this.normalizeText(value).replace(/[.\-\s]/g, '');
  }

  guardar() {
    if (this.isFormInvalid() || this.guardando()) return;

    this.guardando.set(true);
    const { _id, fechaHora_Crea, fechaHora_Modifica, usuarioModifica_id, ...payload } =
      this.fichaModel();

    if (this.isEditing()) {
      payload.tutor_Id = this.data()?.ficha?.tutor_Id || payload.tutor_Id;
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

  agregarTutor() {
    import('@features/veterinaria/tutores/tutores-form/tutores-stepper').then((m) => {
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
          tipoUsuarioForzado: 'tutor',
        },
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
          this.tutoresService.obtenerTutores(this.empresaId()).subscribe((tutores) => {
            const newTutorId = result._id;
            this.fichaModel.update((m) => ({ ...m, tutor_Id: newTutorId }));
            setTimeout(() => location.reload(), 500);
          });
        }
      });
    });
  }
}
