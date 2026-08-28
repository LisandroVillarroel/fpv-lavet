import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { HttpClient, HttpParams } from '@angular/common/http';
import { StorageService } from '@core/guards/storage.service';
import { environment } from '@envs/environment';

type Resumen = {
  totales?: { atenciones?: number; ingresos?: number };
  diagnosticos?: Array<{ _id: string; cantidad: number }>;
  motivos?: Array<{ _id: string; cantidad: number }>;
};

type VacunaProxima = { proximaFechaDosis?: string };
type InventarioResumen = { stock: number; stockMinimo: number };

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, MatCardModule, MatIconModule, MatChipsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export default class Dashboard {
  now = Date.now();
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  readonly resumen = signal<Resumen | null>(null);
  readonly vacunasProximas = signal(0);
  readonly insumosBajoStock = signal(0);

  constructor() {
    const empresaId = this.storage.get<{ user?: { empresa?: { empresaId?: string } } }>(
      'sesion-lavet',
    )?.user?.empresa?.empresaId;
    if (!empresaId) return;
    const params = new HttpParams().set('empresa_Id', empresaId);
    this.http
      .get<{ data: Resumen }>(`${environment.apiBaseUrl}/atencion/reporteria/resumen`, { params })
      .subscribe((response) => this.resumen.set(response.data ?? null));
    this.http
      .get<{ data: VacunaProxima[] }>(`${environment.apiBaseUrl}/atencion/vacunas/proximas`, {
        params: params.set('dias', 30),
      })
      .subscribe((response) => this.vacunasProximas.set(response.data?.length ?? 0));
    this.http
      .get<{ data: InventarioResumen[] }>(`${environment.apiBaseUrl}/inventario`, { params })
      .subscribe((response) =>
        this.insumosBajoStock.set(
          (response.data ?? []).filter((item) => item.stock <= item.stockMinimo).length,
        ),
      );
  }
}
