import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '@envs/environment';
import { IEvolucionHospitalizacion, IHospitalizacion } from './hospitalizacion.interface';

type ApiResponse<T> = { error: boolean; data: T | null; codigo: number; mensaje: string };

@Injectable({ providedIn: 'root' })
export class HospitalizacionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/hospitalizacion`;

  listar(empresaId: string): Observable<IHospitalizacion[]> {
    const params = new HttpParams().set('empresa_Id', empresaId);
    return this.http
      .get<ApiResponse<IHospitalizacion[]>>(this.baseUrl, { params })
      .pipe(map((r) => r.data ?? []));
  }

  obtener(id: string): Observable<IHospitalizacion | null> {
    return this.http
      .get<ApiResponse<IHospitalizacion>>(`${this.baseUrl}/${id}`)
      .pipe(map((r) => r.data));
  }

  crear(data: Partial<IHospitalizacion>): Observable<IHospitalizacion | null> {
    return this.http
      .post<ApiResponse<IHospitalizacion>>(this.baseUrl, data)
      .pipe(map((r) => r.data));
  }

  actualizar(id: string, data: Partial<IHospitalizacion>): Observable<IHospitalizacion | null> {
    return this.http
      .put<ApiResponse<IHospitalizacion>>(`${this.baseUrl}/${id}`, data)
      .pipe(map((r) => r.data));
  }

  eliminar(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  listarEvoluciones(id: string): Observable<IEvolucionHospitalizacion[]> {
    return this.http
      .get<ApiResponse<IEvolucionHospitalizacion[]>>(`${this.baseUrl}/${id}/evoluciones`)
      .pipe(map((r) => r.data ?? []));
  }

  crearEvolucion(
    id: string,
    data: Partial<IEvolucionHospitalizacion>,
  ): Observable<IEvolucionHospitalizacion | null> {
    return this.http
      .post<ApiResponse<IEvolucionHospitalizacion>>(`${this.baseUrl}/${id}/evoluciones`, data)
      .pipe(map((r) => r.data));
  }
}
