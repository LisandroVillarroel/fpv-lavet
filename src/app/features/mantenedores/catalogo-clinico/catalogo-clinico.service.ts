import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { ICatalogoClinico } from './catalogo-clinico.interface';

type CatalogoClinicoApiResponse = {
  error: boolean;
  data: ICatalogoClinico[] | ICatalogoClinico | null;
  codigo: number;
  mensaje: string;
};

@Injectable({ providedIn: 'root' })
export class CatalogoClinicoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/catalogo-clinico`;

  getAll(empresa_Id: string, tipoCatalogoClinico_Id?: string): Observable<ICatalogoClinico[]> {
    let params = new HttpParams().set('empresa_Id', empresa_Id);

    if (tipoCatalogoClinico_Id) {
      params = params.set('tipoCatalogoClinico_Id', tipoCatalogoClinico_Id);
    }

    return this.http
      .get<CatalogoClinicoApiResponse>(this.baseUrl, { params })
      .pipe(map((resp) => (Array.isArray(resp.data) ? resp.data : [])));
  }

  getById(id: string): Observable<ICatalogoClinico | null> {
    return this.http
      .get<CatalogoClinicoApiResponse>(`${this.baseUrl}/${id}`)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data) ? (resp.data as ICatalogoClinico) : null,
        ),
      );
  }

  create(data: Partial<ICatalogoClinico>): Observable<ICatalogoClinico> {
    return this.http.post<CatalogoClinicoApiResponse>(this.baseUrl, data).pipe(
      map((resp) => {
        if (resp.data && !Array.isArray(resp.data)) {
          return resp.data as ICatalogoClinico;
        }

        throw new Error('Respuesta inválida del servidor');
      }),
    );
  }

  update(id: string, data: Partial<ICatalogoClinico>): Observable<ICatalogoClinico> {
    return this.http.put<CatalogoClinicoApiResponse>(`${this.baseUrl}/${id}`, data).pipe(
      map((resp) => {
        if (resp.data && !Array.isArray(resp.data)) {
          return resp.data as ICatalogoClinico;
        }

        throw new Error('Respuesta inválida del servidor');
      }),
    );
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
