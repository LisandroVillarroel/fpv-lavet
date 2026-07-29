import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { IAtencion } from './atencion.interface';

type AtencionResponse = {
  error: boolean;
  data: IAtencion | IAtencion[] | null;
  codigo: number;
  mensaje: string;
};

type ReferenciaAtencion =
  | string
  | {
      _id?: string;
      id?: string;
      nombre?: string;
      nombres?: string;
      apellidoPaterno?: string;
      apellidoMaterno?: string;
    };

@Injectable({ providedIn: 'root' })
export class AtencionesService {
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
      const asRecord = value as Record<string, unknown>;
      if (typeof asRecord['_id'] === 'string') {
        return asRecord['_id'].trim();
      }

      if (typeof asRecord['id'] === 'string') {
        return asRecord['id'].trim();
      }
    }

    return String(value).trim();
  }

  private getNombreCompleto(value: ReferenciaAtencion): string {
    if (!value || typeof value === 'string') {
      return '';
    }

    return [value.nombres, value.apellidoPaterno, value.apellidoMaterno]
      .filter(Boolean)
      .join(' ')
      .trim();
  }

  private getNombre(value: ReferenciaAtencion): string {
    if (!value || typeof value === 'string') {
      return '';
    }

    return value.nombre?.trim() ?? '';
  }

  private normalizeAtencion(atencion: IAtencion): IAtencion {
    const mascota = atencion.mascota_Id as ReferenciaAtencion;
    const propietario = atencion.propietario_Id as ReferenciaAtencion;

    return {
      ...atencion,
      mascota_Id: this.normalizeId(mascota),
      mascotaNombre: atencion.mascotaNombre?.trim() || this.getNombre(mascota),
      propietario_Id: this.normalizeId(propietario),
      propietarioNombre: atencion.propietarioNombre?.trim() || this.getNombreCompleto(propietario),
    };
  }

  obtenerPorEmpresa(empresaId: string): Observable<IAtencion[]> {
    return this.http
      .get<AtencionResponse | IAtencion[]>(`${this.baseUrl}/empresa/${empresaId}`)
      .pipe(
        map((resp) => {
          if (Array.isArray(resp)) {
            return resp.map((atencion) => this.normalizeAtencion(atencion));
          }

          return Array.isArray(resp.data)
            ? resp.data.map((atencion) => this.normalizeAtencion(atencion))
            : [];
        }),
      );
  }

  obtenerPorMascota(mascotaId: string): Observable<IAtencion[]> {
    return this.http
      .get<AtencionResponse>(`${this.baseUrl}/mascota/${mascotaId}`)
      .pipe(
        map((resp) =>
          Array.isArray(resp.data)
            ? resp.data.map((atencion) => this.normalizeAtencion(atencion))
            : [],
        ),
      );
  }

  obtenerPorPropietario(propietarioId: string): Observable<IAtencion[]> {
    return this.http
      .get<AtencionResponse>(`${this.baseUrl}/propietario/${propietarioId}`)
      .pipe(
        map((resp) =>
          Array.isArray(resp.data)
            ? resp.data.map((atencion) => this.normalizeAtencion(atencion))
            : [],
        ),
      );
  }

  obtenerPorId(id: string): Observable<IAtencion | null> {
    return this.http
      .get<AtencionResponse>(`${this.baseUrl}/${id}`)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data) ? this.normalizeAtencion(resp.data) : null,
        ),
      );
  }

  crear(atencion: Partial<IAtencion>): Observable<IAtencion> {
    return this.http
      .post<AtencionResponse>(this.baseUrl, atencion)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data)
            ? this.normalizeAtencion(resp.data)
            : ({} as IAtencion),
        ),
      );
  }

  actualizar(id: string, atencion: Partial<IAtencion>): Observable<IAtencion> {
    return this.http
      .put<AtencionResponse>(`${this.baseUrl}/${id}`, atencion)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data)
            ? this.normalizeAtencion(resp.data)
            : ({} as IAtencion),
        ),
      );
  }

  eliminar(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
