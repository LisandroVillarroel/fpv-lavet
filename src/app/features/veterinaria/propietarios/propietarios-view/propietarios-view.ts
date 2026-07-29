import { Component, Inject, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';
import { IPropietario } from '@features/veterinaria/propietarios/propietariosInterface';
import { PropietariosService } from '@features/veterinaria/propietarios/propietarios.service';

@Component({
  selector: 'app-propietarios-view',
  standalone: true,
  templateUrl: './propietarios-view.html',
  styleUrls: ['./propietarios-view.scss'],
  imports: [
    MatDialogModule,
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    TituloComponentePopup,
  ],
})
export class PropietariosView implements OnInit {
  readonly propietario = signal<IPropietario | null>(null);
  readonly isLoading = signal(false);
  private readonly propietariosService = inject(PropietariosService);
  readonly nombreCompleto = computed(() => {
    const currentOwner = this.propietario();
    return [currentOwner?.nombres, currentOwner?.apellidoPaterno, currentOwner?.apellidoMaterno]
      .filter((value) => !!value)
      .join(' ');
  });

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { propietario?: IPropietario; propietarioId?: string },
  ) {
    this.propietario.set(this.data.propietario ?? null);
  }

  ngOnInit(): void {
    if (!this.data.propietarioId) {
      return;
    }

    this.isLoading.set(true);
    this.propietariosService.obtenerPropietarioPorId(this.data.propietarioId).subscribe({
      next: (propietario) => {
        if (propietario) {
          this.propietario.set(propietario);
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  displayValue(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') {
      return 'No informado';
    }

    return String(value);
  }
}
