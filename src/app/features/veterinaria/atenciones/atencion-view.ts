import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, Inject, computed, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

import TituloComponentePopup from '@app/shared/ui/tituloComponentePopup';
import { IAtencion } from './atencion.interface';

@Component({
  selector: 'app-atencion-view',
  standalone: true,
  templateUrl: './atencion-view.html',
  styleUrls: ['./atencion-view.scss'],
  imports: [
    MatDialogModule,
    MatCardModule,
    MatButtonModule,
    TituloComponentePopup,
    DatePipe,
    CurrencyPipe,
  ],
})
export class AtencionView {
  readonly atencion = signal<IAtencion | null>(null);
  readonly resumen = computed(() => this.atencion()?.resumenCobro ?? {});
  readonly sectionTotals = computed(() => {
    const currentAtencion = this.atencion();

    return {
      examenes: (currentAtencion?.examenes ?? []).reduce(
        (total, item) => total + (item.precio ?? 0),
        0,
      ),
      vacunas: (currentAtencion?.vacunas ?? []).reduce((total, item) => total + (item.costo ?? 0), 0),
      insumos: (currentAtencion?.insumos ?? []).reduce(
        (total, item) => total + (item.cantidad ?? 0) * (item.costoUnitario ?? 0),
        0,
      ),
      procedimientos: (currentAtencion?.procedimientos ?? []).reduce(
        (total, item) => total + (item.subtotal ?? 0),
        0,
      ),
      recetas: (currentAtencion?.recetas ?? []).reduce((total, item) => total + (item.subtotal ?? 0), 0),
      cobros: (currentAtencion?.cobros ?? []).reduce((total, item) => total + (item.subtotal ?? 0), 0),
    };
  });

  constructor(@Inject(MAT_DIALOG_DATA) public data: { atencion: IAtencion }) {
    this.atencion.set(this.data.atencion);
  }

  displayText(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') {
      return 'No informado';
    }

    return String(value);
  }
}
