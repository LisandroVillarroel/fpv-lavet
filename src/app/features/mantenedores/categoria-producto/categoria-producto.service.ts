import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '@envs/environment';
import { ICategoriaProducto } from './categoria-producto.interface';

type ApiResponse<T> = { error: boolean; data: T | null; codigo: number; mensaje: string };

@Injectable({ providedIn: 'root' })
export class CategoriaProductoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/inventario/categorias`;

  getAll(empresaId: string): Observable<ICategoriaProducto[]> {
    return this.http
      .get<ApiResponse<ICategoriaProducto[]>>(
        this.baseUrl,
        { params: new HttpParams().set('empresa_Id', empresaId) },
      )
      .pipe(map((resp) => resp.data ?? []));
  }

  create(data: Partial<ICategoriaProducto>): Observable<ICategoriaProducto | null> {
    return this.http
      .post<ApiResponse<ICategoriaProducto>>(this.baseUrl, data)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, data: Partial<ICategoriaProducto>): Observable<ICategoriaProducto | null> {
    return this.http
      .put<ApiResponse<ICategoriaProducto>>(`${this.baseUrl}/${id}`, data)
      .pipe(map((resp) => resp.data));
  }

  remove(id: string, empresaId: string): Observable<ICategoriaProducto | null> {
    return this.http
      .delete<ApiResponse<ICategoriaProducto>>(
        `${this.baseUrl}/${id}`,
        { params: new HttpParams().set('empresa_Id', empresaId) },
      )
      .pipe(map((resp) => resp.data));
  }
}
