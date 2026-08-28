import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '@envs/environment';
import { IInventarioInsumo, IMovimientoInventario } from './inventario.interface';

type ApiResponse<T> = { error: boolean; data: T | null; codigo: number; mensaje: string };

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/inventario`;

  listar(empresaId: string): Observable<IInventarioInsumo[]> {
    return this.http
      .get<
        ApiResponse<IInventarioInsumo[]>
      >(this.baseUrl, { params: new HttpParams().set('empresa_Id', empresaId) })
      .pipe(map((r) => r.data ?? []));
  }

  guardar(data: Partial<IInventarioInsumo>): Observable<IInventarioInsumo | null> {
    return this.http
      .post<ApiResponse<IInventarioInsumo>>(this.baseUrl, data)
      .pipe(map((r) => r.data));
  }

  mover(
    data: Partial<IMovimientoInventario>,
  ): Observable<{ inventario: IInventarioInsumo; movimiento: IMovimientoInventario } | null> {
    return this.http
      .post<
        ApiResponse<{ inventario: IInventarioInsumo; movimiento: IMovimientoInventario }>
      >(`${this.baseUrl}/movimientos`, data)
      .pipe(map((r) => r.data));
  }

  movimientos(empresaId: string, insumoId?: string): Observable<IMovimientoInventario[]> {
    let params = new HttpParams().set('empresa_Id', empresaId);
    if (insumoId) params = params.set('insumo_Id', insumoId);
    return this.http
      .get<ApiResponse<IMovimientoInventario[]>>(`${this.baseUrl}/movimientos`, { params })
      .pipe(map((r) => r.data ?? []));
  }
}
