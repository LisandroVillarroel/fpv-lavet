import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '@envs/environment';
import { ICategoriaInventario } from './categoria-inventario.interface';

type ApiResponse<T> = { error: boolean; data: T | null; codigo: number; mensaje: string };

@Injectable({ providedIn: 'root' })
export class CategoriaInventarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/inventario/categorias`;

  getAll(empresaId: string): Observable<ICategoriaInventario[]> {
    return this.http
      .get<ApiResponse<ICategoriaInventario[]>>(
        this.baseUrl,
        { params: new HttpParams().set('empresa_Id', empresaId) },
      )
      .pipe(map((resp) => resp.data ?? []));
  }

  create(data: Partial<ICategoriaInventario>): Observable<ICategoriaInventario | null> {
    return this.http
      .post<ApiResponse<ICategoriaInventario>>(this.baseUrl, data)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, data: Partial<ICategoriaInventario>): Observable<ICategoriaInventario | null> {
    return this.http
      .put<ApiResponse<ICategoriaInventario>>(`${this.baseUrl}/${id}`, data)
      .pipe(map((resp) => resp.data));
  }

  remove(id: string, empresaId: string): Observable<ICategoriaInventario | null> {
    return this.http
      .delete<ApiResponse<ICategoriaInventario>>(
        `${this.baseUrl}/${id}`,
        { params: new HttpParams().set('empresa_Id', empresaId) },
      )
      .pipe(map((resp) => resp.data));
  }
}
