import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { ITipoCobro } from './tipo-cobro.interface';

@Injectable({ providedIn: 'root' })
export class TiposCobroService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/tipo-cobro`;

  getAll(empresa_Id: string): Observable<ITipoCobro[]> {
    return this.http
      .get<{ error: boolean; data: ITipoCobro[] }>(`${this.baseUrl}?empresa_Id=${empresa_Id}`)
      .pipe(map((resp) => resp.data ?? []));
  }

  create(data: Partial<ITipoCobro>): Observable<ITipoCobro> {
    return this.http
      .post<{ error: boolean; data: ITipoCobro }>(this.baseUrl, data)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, data: Partial<ITipoCobro>): Observable<ITipoCobro> {
    return this.http
      .put<{ error: boolean; data: ITipoCobro }>(`${this.baseUrl}/${id}`, data)
      .pipe(map((resp) => resp.data));
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
