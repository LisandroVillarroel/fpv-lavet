import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { UsuarioService } from '@features/mantenedores/usuarios/usuarios.service';
import { IUsuario } from '@features/mantenedores/usuarios/usuariosInterface';
import { environment } from '@envs/environment';
import { ITutor } from '@features/veterinaria/tutores/tutoresInterface';

type ApiResponse<T> = {
  error: boolean;
  data: T;
  codigo: number;
  mensaje: string;
};

@Injectable({ providedIn: 'root' })
export class TutoresService {
  private readonly http = inject(HttpClient);
  private readonly usuarioService = inject(UsuarioService);

  obtenerTutores(empresaId: string): Observable<ITutor[]> {
    const tutoresApi$ = this.http
      .get<ApiResponse<ITutor[]> | ITutor[]>(`${environment.apiBaseUrl}/tutor/empresa/${empresaId}`)
      .pipe(
        map((response) => (Array.isArray(response) ? response : (response.data ?? []))),
        catchError(() => of([] as ITutor[])),
      );

    const tutoresDesdeUsuarios$ = this.usuarioService.obtenerUsuarios(empresaId).pipe(
      map((usuarios) => this.mapUsuariosATutores(usuarios)),
      catchError(() => of([] as ITutor[])),
    );

    return forkJoin([tutoresApi$, tutoresDesdeUsuarios$]).pipe(
      map(([tutoresApi, tutoresDesdeUsuarios]) =>
        this.mergeTutoresUnicos(tutoresApi, tutoresDesdeUsuarios),
      ),
    );
  }

  obtenerTutorPorId(id: string): Observable<ITutor | null> {
    return this.http
      .get<ApiResponse<ITutor | null>>(`${environment.apiBaseUrl}/tutor/${id}`)
      .pipe(map((response) => response.data ?? null));
  }

  agregarTutor(tutor: ITutor): Observable<ITutor> {
    return this.http
      .post<ApiResponse<ITutor>>(`${environment.apiBaseUrl}/tutor`, this.mapTutor(tutor))
      .pipe(map((response) => response.data));
  }

  modificarTutor(id: string, tutor: ITutor): Observable<ITutor> {
    return this.http
      .put<ApiResponse<ITutor>>(`${environment.apiBaseUrl}/tutor/${id}`, this.mapTutor(tutor))
      .pipe(map((response) => response.data));
  }

  agregarModificarTutor(tutor: ITutor): Observable<ITutor> {
    return tutor._id ? this.modificarTutor(tutor._id, tutor) : this.agregarTutor(tutor);
  }

  obtenerRegionesComunas() {
    return this.usuarioService.obtenerRegionesComunas();
  }

  eliminarTutor(id: string): Observable<unknown> {
    return this.http.delete(`${environment.apiBaseUrl}/tutor/${id}`);
  }

  private mapTutor(tutor: ITutor): ITutor {
    return {
      ...tutor,
      tipoUsuario: 'Tutor',
    };
  }

  private mapUsuarioToTutor(usuario: IUsuario): ITutor {
    return {
      _id: usuario._id,
      usuario: usuario.usuario,
      rutUsuario: usuario.rutUsuario,
      nombres: usuario.nombres,
      apellidoPaterno: usuario.apellidoPaterno,
      apellidoMaterno: usuario.apellidoMaterno,
      telefono: usuario.telefono,
      email: usuario.email,
      direccion: usuario.direccion,
      region: usuario.region,
      comuna: usuario.comuna,
      MenuItem: usuario.MenuItem,
      tipoUsuario: 'Tutor',
      fotoUrl: usuario.fotoUrl,
      empresa: usuario.empresa,
      estadoUsuario: usuario.estadoUsuario,
      estado: usuario.estado,
      usuarioCrea_id: usuario.usuarioCrea_id,
      fechaHora_Crea: usuario.fechaHora_Crea,
      usuarioModifica_id: usuario.usuarioModifica_id,
      fechaHora_Modifica: usuario.fechaHora_Modifica,
    };
  }

  private mapUsuariosATutores(usuarios: IUsuario[]): ITutor[] {
    const usuariosActivos = usuarios.filter(
      (usuario) => this.normalizeText(usuario.estadoUsuario) === 'activo',
    );

    const usuariosTutor = usuariosActivos.filter(
      (usuario) => this.normalizeText(usuario.tipoUsuario) === 'Tutor',
    );

    return usuariosTutor.map((usuario) => this.mapUsuarioToTutor(usuario));
  }

  private mergeTutoresUnicos(primary: ITutor[], secondary: ITutor[]): ITutor[] {
    const merged = [...primary, ...secondary];
    const byKey = new Map<string, ITutor>();

    for (const tutor of merged) {
      const key = tutor._id?.trim() || tutor.rutUsuario?.trim();
      if (!key || byKey.has(key)) {
        continue;
      }

      byKey.set(key, tutor);
    }

    return Array.from(byKey.values());
  }

  private normalizeText(value: string): string {
    return (value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}
