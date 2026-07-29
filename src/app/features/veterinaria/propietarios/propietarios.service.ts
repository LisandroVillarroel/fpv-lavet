import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { UsuarioService } from '@features/mantenedores/usuarios/usuarios.service';
import { environment } from '@envs/environment';
import { IPropietario } from '@features/veterinaria/propietarios/propietariosInterface';

type ApiResponse<T> = {
  error: boolean;
  data: T;
  codigo: number;
  mensaje: string;
};

@Injectable({ providedIn: 'root' })
export class PropietariosService {
  private readonly http = inject(HttpClient);
  private readonly usuarioService = inject(UsuarioService);

  obtenerPropietarios(empresaId: string): Observable<IPropietario[]> {
    return this.http
      .get<
        ApiResponse<IPropietario[]> | IPropietario[]
      >(`${environment.apiBaseUrl}/propietario/empresa/${empresaId}`)
      .pipe(map((response) => (Array.isArray(response) ? response : (response.data ?? []))));
  }

  obtenerPropietarioPorId(id: string): Observable<IPropietario | null> {
    return this.http
      .get<ApiResponse<IPropietario | null>>(`${environment.apiBaseUrl}/propietario/${id}`)
      .pipe(map((response) => response.data ?? null));
  }

  agregarPropietario(propietario: IPropietario): Observable<IPropietario> {
    return this.http
      .post<
        ApiResponse<IPropietario>
      >(`${environment.apiBaseUrl}/propietario`, this.mapPropietario(propietario))
      .pipe(map((response) => response.data));
  }

  modificarPropietario(id: string, propietario: IPropietario): Observable<IPropietario> {
    return this.http
      .put<
        ApiResponse<IPropietario>
      >(`${environment.apiBaseUrl}/propietario/${id}`, this.mapPropietario(propietario))
      .pipe(map((response) => response.data));
  }

  agregarModificarPropietario(propietario: IPropietario): Observable<IPropietario> {
    return propietario._id
      ? this.modificarPropietario(propietario._id, propietario)
      : this.agregarPropietario(propietario);
  }

  obtenerRegionesComunas() {
    return this.usuarioService.obtenerRegionesComunas();
  }

  eliminarPropietario(id: string): Observable<unknown> {
    return this.http.delete(`${environment.apiBaseUrl}/propietario/${id}`);
  }

  private mapPropietario(propietario: IPropietario): IPropietario {
    return {
      ...propietario,
      tipoUsuario: 'Propietario',
    };
  }
}
