import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IEsquemaVacuna } from './esquema-vacuna.interface';
import { StorageService } from '@core/guards/storage.service';
import { environment } from '@envs/environment';

@Injectable({
  providedIn: 'root',
})
export class EsquemaVacunasService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  private readonly baseUrl = `${environment.apiBaseUrl}/esquema-vacunas`;

  getAll(empresa_Id: string): Observable<IEsquemaVacuna[]> {
    return this.http
      .get<{ error: boolean; data: IEsquemaVacuna[] }>(`${this.baseUrl}?empresaId=${empresa_Id}`)
      .pipe(map((resp) => resp.data ?? []));
  }

  getById(id: string): Observable<IEsquemaVacuna> {
    return this.http
      .get<{ error: boolean; data: IEsquemaVacuna }>(`${this.baseUrl}/${id}`)
      .pipe(map((resp) => resp.data));
  }

  create(esquema: IEsquemaVacuna): Observable<IEsquemaVacuna> {
    return this.http
      .post<{ error: boolean; data: IEsquemaVacuna; mensaje: string }>(`${this.baseUrl}`, esquema)
      .pipe(map((resp) => resp.data));
  }

  update(id: string, esquema: Partial<IEsquemaVacuna>): Observable<IEsquemaVacuna> {
    return this.http
      .put<{ error: boolean; data: IEsquemaVacuna; mensaje: string }>(`${this.baseUrl}/${id}`, esquema)
      .pipe(map((resp) => resp.data));
  }

  delete(id: string): Observable<IEsquemaVacuna> {
    return this.http
      .put<{ error: boolean; data: IEsquemaVacuna; mensaje: string }>(`${this.baseUrl}/eliminar/${id}`, {})
      .pipe(map((resp) => resp.data));
  }
}
