import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { ITipoAtencion } from './tipo-atencion.interface';

@Injectable({ providedIn: 'root' })
export class TiposAtencionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/tipo-atencion`;

  getAll(empresa_Id: string): Observable<ITipoAtencion[]> {
    return this.http
      .get<{ error: boolean; data: ITipoAtencion[] }>(`${this.baseUrl}?empresa_Id=${empresa_Id}`)
      .pipe(map((resp) => resp.data ?? []));
  }

  create(data: Partial<ITipoAtencion>): Observable<ITipoAtencion> {
    return this.http
      .post<{ error: boolean; data: ITipoAtencion }>(this.baseUrl, data)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, data: Partial<ITipoAtencion>): Observable<ITipoAtencion> {
    return this.http
      .put<{ error: boolean; data: ITipoAtencion }>(`${this.baseUrl}/${id}`, data)
      .pipe(map((resp) => resp.data));
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
