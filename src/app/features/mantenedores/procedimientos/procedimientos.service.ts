import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { IProcedimiento } from './procedimiento.interface';

@Injectable({ providedIn: 'root' })
export class ProcedimientosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/procedimiento`;

  getAll(empresa_Id: string): Observable<IProcedimiento[]> {
    return this.http
      .get<{ error: boolean; data: IProcedimiento[] }>(`${this.baseUrl}?empresa_Id=${empresa_Id}`)
      .pipe(map((resp) => resp.data ?? []));
  }

  create(data: Partial<IProcedimiento>): Observable<IProcedimiento> {
    return this.http
      .post<{ error: boolean; data: IProcedimiento }>(this.baseUrl, data)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, data: Partial<IProcedimiento>): Observable<IProcedimiento> {
    return this.http
      .put<{ error: boolean; data: IProcedimiento }>(`${this.baseUrl}/${id}`, data)
      .pipe(map((resp) => resp.data));
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
