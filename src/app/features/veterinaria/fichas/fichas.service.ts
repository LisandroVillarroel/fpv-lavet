import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { IFicha } from './ficha.interface';

type FichaResponse = {
  error: boolean;
  data: IFicha | IFicha[] | null;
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
export class FichasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/ficha`;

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

  private normalizeFicha(ficha: IFicha): IFicha {
    const propietario = ficha.propietario_Id as ReferenciaConNombre;
    const especie = ficha.especie_Id as ReferenciaConNombre;
    const raza = ficha.raza_Id as ReferenciaConNombre;

    return {
      ...ficha,
      propietario_Id: this.normalizeId(propietario),
      propietarioNombre: ficha.propietarioNombre?.trim() || this.getPropietarioNombre(propietario),
      especie_Id: this.normalizeId(especie),
      especieNombre: ficha.especieNombre?.trim() || this.getNombre(especie),
      raza_Id: this.normalizeId(raza),
      razaNombre: ficha.razaNombre?.trim() || this.getNombre(raza),
    };
  }

  obtenerPorEmpresa(empresaId: string): Observable<IFicha[]> {
    return this.http.get<FichaResponse | IFicha[]>(`${this.baseUrl}/empresa/${empresaId}`).pipe(
      map((resp) => {
        if (Array.isArray(resp)) {
          return resp.map((ficha) => this.normalizeFicha(ficha));
        }

        return Array.isArray(resp.data) ? resp.data.map((ficha) => this.normalizeFicha(ficha)) : [];
      }),
    );
  }

  obtenerPorPropietario(propietarioId: string): Observable<IFicha[]> {
    return this.http
      .get<FichaResponse>(`${this.baseUrl}/propietario/${propietarioId}`)
      .pipe(
        map((resp) =>
          Array.isArray(resp.data) ? resp.data.map((ficha) => this.normalizeFicha(ficha)) : [],
        ),
      );
  }

  obtenerPorId(id: string): Observable<IFicha | null> {
    return this.http
      .get<FichaResponse>(`${this.baseUrl}/${id}`)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data) ? this.normalizeFicha(resp.data) : null,
        ),
      );
  }

  crear(ficha: Partial<IFicha>): Observable<IFicha> {
    return this.http
      .post<FichaResponse>(this.baseUrl, ficha)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data) ? this.normalizeFicha(resp.data) : ({} as IFicha),
        ),
      );
  }

  actualizar(id: string, ficha: Partial<IFicha>): Observable<IFicha> {
    return this.http
      .put<FichaResponse>(`${this.baseUrl}/${id}`, ficha)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data) ? this.normalizeFicha(resp.data) : ({} as IFicha),
        ),
      );
  }

  eliminar(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
