import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { IMascota } from './mascota.interface';

type MascotaResponse = {
  error: boolean;
  data: IMascota | IMascota[] | null;
  codigo: number;
  mensaje: string;
};

type ReferenciaConNombre =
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
export class MascotasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/mascota`;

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

  private getPropietarioNombre(propietario: ReferenciaConNombre): string {
    if (!propietario || typeof propietario === 'string') {
      return '';
    }

    return [propietario.nombres, propietario.apellidoPaterno, propietario.apellidoMaterno]
      .filter(Boolean)
      .join(' ')
      .trim();
  }

  private getNombre(value: ReferenciaConNombre): string {
    if (!value || typeof value === 'string') {
      return '';
    }

    return value.nombre?.trim() ?? '';
  }

  private normalizeMascota(mascota: IMascota): IMascota {
    const propietario = mascota.propietario_Id as ReferenciaConNombre;
    const especie = mascota.especie_Id as ReferenciaConNombre;
    const raza = mascota.raza_Id as ReferenciaConNombre;

    return {
      ...mascota,
      propietario_Id: this.normalizeId(propietario),
      propietarioNombre:
        mascota.propietarioNombre?.trim() || this.getPropietarioNombre(propietario),
      especie_Id: this.normalizeId(especie),
      especieNombre: mascota.especieNombre?.trim() || this.getNombre(especie),
      raza_Id: this.normalizeId(raza),
      razaNombre: mascota.razaNombre?.trim() || this.getNombre(raza),
    };
  }

  obtenerPorEmpresa(empresaId: string): Observable<IMascota[]> {
    return this.http.get<MascotaResponse | IMascota[]>(`${this.baseUrl}/empresa/${empresaId}`).pipe(
      map((resp) => {
        if (Array.isArray(resp)) {
          return resp.map((mascota) => this.normalizeMascota(mascota));
        }

        return Array.isArray(resp.data)
          ? resp.data.map((mascota) => this.normalizeMascota(mascota))
          : [];
      }),
    );
  }

  obtenerPorPropietario(propietarioId: string): Observable<IMascota[]> {
    return this.http
      .get<MascotaResponse>(`${this.baseUrl}/propietario/${propietarioId}`)
      .pipe(
        map((resp) =>
          Array.isArray(resp.data)
            ? resp.data.map((mascota) => this.normalizeMascota(mascota))
            : [],
        ),
      );
  }

  obtenerPorId(id: string): Observable<IMascota | null> {
    return this.http
      .get<MascotaResponse>(`${this.baseUrl}/${id}`)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data) ? this.normalizeMascota(resp.data) : null,
        ),
      );
  }

  crear(mascota: Partial<IMascota>): Observable<IMascota> {
    return this.http
      .post<MascotaResponse>(this.baseUrl, mascota)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data)
            ? this.normalizeMascota(resp.data)
            : ({} as IMascota),
        ),
      );
  }

  actualizar(id: string, mascota: Partial<IMascota>): Observable<IMascota> {
    return this.http
      .put<MascotaResponse>(`${this.baseUrl}/${id}`, mascota)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data)
            ? this.normalizeMascota(resp.data)
            : ({} as IMascota),
        ),
      );
  }

  eliminar(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
