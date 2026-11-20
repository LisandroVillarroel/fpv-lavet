import { Component, Inject, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';
import { ITutor } from '@features/veterinaria/tutores/tutoresInterface';
import { TutoresService } from '@features/veterinaria/tutores/tutores.service';

@Component({
  selector: 'app-tutores-view',
  standalone: true,
  templateUrl: './tutores-view.html',
  styleUrls: ['./tutores-view.scss'],
  imports: [
    MatDialogModule,
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    TituloComponentePopup,
  ],
})
export class TutoresView implements OnInit {
  readonly tutor = signal<ITutor | null>(null);
  readonly isLoading = signal(false);
  private readonly tutoresService = inject(TutoresService);
  readonly nombreCompleto = computed(() => {
    const currentTutor = this.tutor();
    return [currentTutor?.nombres, currentTutor?.apellidoPaterno, currentTutor?.apellidoMaterno]
      .filter((value) => !!value)
      .join(' ');
  });

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { tutor?: ITutor; tutorId?: string },
  ) {
    this.tutor.set(this.data.tutor ?? null);
  }

  ngOnInit(): void {
    if (!this.data.tutorId) {
      return;
    }

    this.isLoading.set(true);
    this.tutoresService.obtenerTutorPorId(this.data.tutorId).subscribe({
      next: (tutor) => {
        if (tutor) {
          this.tutor.set(tutor);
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
