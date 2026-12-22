import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { ICargoAdicional } from './cargo-adicional.interface';

@Injectable({ providedIn: 'root' })
export class CargosAdicionalesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/cargo-adicional`;

  getAll(empresa_Id: string): Observable<ICargoAdicional[]> {
    return this.http
      .get<{ error: boolean; data: ICargoAdicional[] }>(`${this.baseUrl}?empresa_Id=${empresa_Id}`)
      .pipe(map((resp) => resp.data ?? []));
  }

  create(data: Partial<ICargoAdicional>): Observable<ICargoAdicional> {
    return this.http
      .post<{ error: boolean; data: ICargoAdicional }>(this.baseUrl, data)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, data: Partial<ICargoAdicional>): Observable<ICargoAdicional> {
    return this.http
      .put<{ error: boolean; data: ICargoAdicional }>(`${this.baseUrl}/${id}`, data)
      .pipe(map((resp) => resp.data));
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
