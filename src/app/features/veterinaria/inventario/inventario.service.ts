import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '@envs/environment';
import {
  IArticuloInventario,
  ICategoriaProducto,
  IMovimientoArticulo,
  IInventarioInsumo,
  IMovimientoInventario,
} from './inventario.interface';

type ApiResponse<T> = { error: boolean; data: T | null; codigo: number; mensaje: string };

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/inventario`;

  // Métodos para Artículos de Inventario (nuevo modelo)
  listarArticulos(empresaId: string): Observable<IArticuloInventario[]> {
    return this.http
      .get<ApiResponse<IArticuloInventario[]>>(
        `${this.baseUrl}/articulos`,
        { params: new HttpParams().set('empresa_Id', empresaId) }
      )
      .pipe(map((r) => r.data ?? []));
  }

  guardarArticulo(data: Partial<IArticuloInventario>): Observable<IArticuloInventario | null> {
    return this.http
      .post<ApiResponse<IArticuloInventario>>(`${this.baseUrl}/articulos`, data)
      .pipe(map((r) => r.data));
  }

  actualizarArticulo(
    id: string,
    data: Partial<IArticuloInventario>
  ): Observable<IArticuloInventario | null> {
    return this.http
      .put<ApiResponse<IArticuloInventario>>(`${this.baseUrl}/articulos/${id}`, data)
      .pipe(map((r) => r.data));
  }

  moverArticulo(
    data: Partial<IMovimientoArticulo>
  ): Observable<{ articulo: IArticuloInventario; movimiento: IMovimientoArticulo } | null> {
    return this.http
      .post<
        ApiResponse<{ articulo: IArticuloInventario; movimiento: IMovimientoArticulo }>
      >(`${this.baseUrl}/articulos/movimientos`, data)
      .pipe(map((r) => r.data));
  }

  movimientosArticulo(empresaId: string, articuloId?: string): Observable<IMovimientoArticulo[]> {
    let params = new HttpParams().set('empresa_Id', empresaId);
    if (articuloId) params = params.set('articuloInventario_Id', articuloId);
    return this.http
      .get<ApiResponse<IMovimientoArticulo[]>>(`${this.baseUrl}/articulos/movimientos`, { params })
      .pipe(map((r) => r.data ?? []));
  }

  // Métodos para Categorías de Producto
  listarCategorias(empresaId: string): Observable<ICategoriaProducto[]> {
    return this.http
      .get<ApiResponse<ICategoriaProducto[]>>(
        `${this.baseUrl}/categorias`,
        { params: new HttpParams().set('empresa_Id', empresaId) }
      )
      .pipe(map((r) => r.data ?? []));
  }

  guardarCategoria(data: Partial<ICategoriaProducto>): Observable<ICategoriaProducto | null> {
    return this.http
      .post<ApiResponse<ICategoriaProducto>>(`${this.baseUrl}/categorias`, data)
      .pipe(map((r) => r.data));
  }

  // Métodos para Insumos (compatibilidad con modelo antiguo)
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
