import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { IMedicamento } from './medicamento.interface';

@Injectable({ providedIn: 'root' })
export class MedicamentosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/medicamento`;

  getAll(empresa_Id: string): Observable<IMedicamento[]> {
    return this.http
      .get<{ error: boolean; data: IMedicamento[] }>(`${this.baseUrl}?empresa_Id=${empresa_Id}`)
      .pipe(map((resp) => resp.data ?? []));
  }

  create(data: Partial<IMedicamento>): Observable<IMedicamento> {
    return this.http
      .post<{ error: boolean; data: IMedicamento }>(this.baseUrl, data)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, data: Partial<IMedicamento>): Observable<IMedicamento> {
    return this.http
      .put<{ error: boolean; data: IMedicamento }>(`${this.baseUrl}/${id}`, data)
      .pipe(map((resp) => resp.data));
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
