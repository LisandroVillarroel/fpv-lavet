import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { IVacuna } from './vacuna.interface';

@Injectable({ providedIn: 'root' })
export class VacunasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/vacunas`;

  getAll(empresa_Id: string): Observable<IVacuna[]> {
    return this.http
      .get<{ error: boolean; data: IVacuna[] }>(`${this.baseUrl}?empresa_Id=${empresa_Id}`)
      .pipe(map((resp) => resp.data ?? []));
  }

  create(data: Partial<IVacuna>): Observable<IVacuna> {
    return this.http
      .post<{ error: boolean; data: IVacuna }>(this.baseUrl, data)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, data: Partial<IVacuna>): Observable<IVacuna> {
    return this.http
      .put<{ error: boolean; data: IVacuna }>(`${this.baseUrl}/${id}`, data)
      .pipe(map((resp) => resp.data));
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
