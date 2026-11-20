import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { ITipoVeterinario } from './tipo-veterinario.interface';

@Injectable({ providedIn: 'root' })
export class TipoVeterinarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/tipo-veterinarios`;

  getAll(idEmpresa: string): Observable<ITipoVeterinario[]> {
    console.log(`Fetching tipo veterinarios for idEmpresa: ${idEmpresa}`);
    return this.http
      .get<{ error: boolean; data: ITipoVeterinario[] }>(`${this.baseUrl}?idEmpresa=${idEmpresa}`)
      .pipe(map((resp) => resp.data ?? []));
  }

  create(data: Partial<ITipoVeterinario>): Observable<ITipoVeterinario> {
    return this.http
      .post<{ error: boolean; data: ITipoVeterinario }>(this.baseUrl, data)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, data: Partial<ITipoVeterinario>): Observable<ITipoVeterinario> {
    return this.http
      .put<{ error: boolean; data: ITipoVeterinario }>(`${this.baseUrl}/${id}`, data)
      .pipe(map((resp) => resp.data));
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
