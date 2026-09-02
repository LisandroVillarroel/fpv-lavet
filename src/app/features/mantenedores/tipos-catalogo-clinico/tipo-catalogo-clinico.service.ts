import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '@envs/environment';
import { ITipoCatalogoClinico } from './tipo-catalogo-clinico.interface';

type ApiResponse<T> = { error: boolean; data: T | null; codigo: number; mensaje: string };

@Injectable({ providedIn: 'root' })
export class TipoCatalogoClinicoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/tipo-catalogo-clinico`;

  getAll(empresaId: string): Observable<ITipoCatalogoClinico[]> {
    return this.http
      .get<
        ApiResponse<ITipoCatalogoClinico[]>
      >(this.baseUrl, { params: new HttpParams().set('empresa_Id', empresaId) })
      .pipe(map((response) => response.data ?? []));
  }

  create(data: Partial<ITipoCatalogoClinico>): Observable<ITipoCatalogoClinico | null> {
    return this.http
      .post<ApiResponse<ITipoCatalogoClinico>>(this.baseUrl, data)
      .pipe(map((response) => response.data));
  }

  update(id: string, data: Partial<ITipoCatalogoClinico>): Observable<ITipoCatalogoClinico | null> {
    return this.http
      .put<ApiResponse<ITipoCatalogoClinico>>(`${this.baseUrl}/${id}`, data)
      .pipe(map((response) => response.data));
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
