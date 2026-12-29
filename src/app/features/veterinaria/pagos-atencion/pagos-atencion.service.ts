import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { IAtencionPago, IPagoAtencionPayload } from './pagos-atencion.interface';

type ApiResponse<T> = {
  error: boolean;
  data: T;
  codigo: number;
  mensaje: string;
};

type ListarAtencionesFiltros = {
  estadoCobro?: 'noPagado' | 'Pendiente' | 'Parcial' | 'Pagado' | 'todos';
  fechaDesde?: string;
  fechaHasta?: string;
};

@Injectable({ providedIn: 'root' })
export class PagosAtencionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/atencion`;

  private normalizeId(value: unknown): string {
    if (!value) {
      return '';
    }

    if (typeof value === 'string' || typeof value === 'number') {
      return String(value).trim();
    }

    if (typeof value === 'object') {
      const record = value as Record<string, unknown>;
      if (typeof record['_id'] === 'string') {
        return record['_id'].trim();
      }

      if (typeof record['id'] === 'string') {
        return record['id'].trim();
      }
    }

    return String(value).trim();
  }

  private extractFichaNombre(value: unknown): string {
    if (!value || typeof value !== 'object') {
      return '';
    }

    const record = value as Record<string, unknown>;
    if (typeof record['nombre'] === 'string') {
      return record['nombre'].trim();
    }

    return '';
  }

  private normalizeAtencion(atencion: IAtencionPago): IAtencionPago {
    const fichaRaw = atencion.ficha_Id as unknown;
    return {
      ...atencion,
      ficha_Id: this.normalizeId(fichaRaw),
      fichaNombre: atencion.fichaNombre?.trim() || this.extractFichaNombre(fichaRaw),
    };
  }

  listarAtencionesEmpresa(empresaId: string, filtros?: ListarAtencionesFiltros): Observable<IAtencionPago[]> {
    let params = new HttpParams();
    if (filtros?.estadoCobro) {
      params = params.set('estadoCobro', filtros.estadoCobro);
    }
    if (filtros?.fechaDesde) {
      params = params.set('fechaDesde', filtros.fechaDesde);
    }
    if (filtros?.fechaHasta) {
      params = params.set('fechaHasta', filtros.fechaHasta);
    }

    return this.http
      .get<ApiResponse<IAtencionPago[]> | IAtencionPago[]>(`${this.baseUrl}/empresa/${empresaId}`, { params })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) {
            return response.map((item) => this.normalizeAtencion(item));
          }

          if (response.error || !Array.isArray(response.data)) {
            return [];
          }

          return response.data.map((item) => this.normalizeAtencion(item));
        }),
      );
  }

  obtenerAtencionPorId(atencionId: string): Observable<IAtencionPago | null> {
    return this.http
      .get<ApiResponse<IAtencionPago | null>>(`${this.baseUrl}/${atencionId}`)
      .pipe(
        map((response) => {
          if (response.error || !response.data) {
            return null;
          }

          return this.normalizeAtencion(response.data);
        }),
      );
  }

  registrarPago(atencionId: string, payload: IPagoAtencionPayload): Observable<IAtencionPago> {
    return this.http
      .post<ApiResponse<IAtencionPago>>(`${this.baseUrl}/${atencionId}/pago`, payload)
      .pipe(
        map((response) => {
          if (response.error || !response.data) {
            throw new Error(response.mensaje || 'No fue posible registrar el pago.');
          }

          return this.normalizeAtencion(response.data);
        }),
      );
  }
}
