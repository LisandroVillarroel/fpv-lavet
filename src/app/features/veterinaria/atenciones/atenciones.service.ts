import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '@envs/environment';
import { IAtencion, IDocumentoClinico, IVacunaAplicada } from './atencion.interface';

type AtencionResponse = {
  error: boolean;
  data: IAtencion | IAtencion[] | null;
  codigo: number;
  mensaje: string;
};

type ApiResponse<T> = {
  error: boolean;
  data: T;
  codigo: number;
  mensaje: string;
};

export type IVacunaProxima = IVacunaAplicada & {
  atencion_Id?: string;
  ficha_Id?: string;
  fichaNombre?: string;
  tutorNombre?: string;
  vacunaIndex?: number;
};

type ReferenciaAtencion =
  | string
  | {
      _id?: string;
      id?: string;
      nombre?: string;
      especieNombre?: string;
      tutorNombre?: string;
      especie_Id?: {
        nombre?: string;
      };
      tutor_Id?: {
        nombres?: string;
        apellidoPaterno?: string;
        apellidoMaterno?: string;
      };
    };

type ReferenciaProcedimiento =
  | string
  | {
      _id?: string;
      id?: string;
      nombre?: string;
      precio?: number;
    };

type ReferenciaMedicamento =
  | string
  | {
      _id?: string;
      id?: string;
      nombre?: string;
      precio?: number;
    };

type ReferenciaCargoAdicional =
  | string
  | {
      _id?: string;
      id?: string;
      nombre?: string;
    };

type ReferenciaTipoAtencion =
  | string
  | {
      _id?: string;
      id?: string;
      nombre?: string;
    };

@Injectable({ providedIn: 'root' })
export class AtencionesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/atencion`;
  private readonly defaultSaveError = 'No fue posible guardar la atención.';

  private normalizeId(value: unknown): string {
    if (!value) {
      return '';
    }

    if (typeof value === 'string' || typeof value === 'number') {
      return String(value).trim();
    }

    if (typeof value === 'object') {
      const asRecord = value as Record<string, unknown>;
      if (typeof asRecord['_id'] === 'string') {
        return asRecord['_id'].trim();
      }

      if (typeof asRecord['id'] === 'string') {
        return asRecord['id'].trim();
      }
    }

    return String(value).trim();
  }

  private getNombre(value: ReferenciaAtencion): string {
    if (!value || typeof value === 'string') {
      return '';
    }

    return value.nombre?.trim() ?? '';
  }

  private getNombreCompletoDesdeFicha(value: ReferenciaAtencion): string {
    if (!value || typeof value === 'string') {
      return '';
    }

    const tutor = value.tutor_Id;
    if (!tutor) {
      return value.tutorNombre?.trim() ?? '';
    }

    return [tutor.nombres, tutor.apellidoPaterno, tutor.apellidoMaterno]
      .filter(Boolean)
      .join(' ')
      .trim();
  }

  private getEspecieNombreDesdeFicha(value: ReferenciaAtencion): string {
    if (!value || typeof value === 'string') {
      return '';
    }

    return value.especie_Id?.nombre?.trim() || value.especieNombre?.trim() || '';
  }

  private normalizeAtencion(atencion: IAtencion): IAtencion {
    const ficha = atencion.ficha_Id as ReferenciaAtencion;
    const tipoAtencionRef = atencion.tipoAtencion_Id as ReferenciaTipoAtencion;
    const procedimientos = (atencion.procedimientos ?? []).map((item) => {
      const procedimientoRef = item.procedimiento_Id as ReferenciaProcedimiento;
      const procedimientoId = this.normalizeId(procedimientoRef);
      const procedimientoNombre =
        item.nombre?.trim() ||
        (typeof procedimientoRef === 'object' ? (procedimientoRef?.nombre?.trim() ?? '') : '');

      return {
        ...item,
        procedimiento_Id: procedimientoId,
        nombre: procedimientoNombre,
      };
    });
    const recetas = (atencion.recetas ?? []).map((item) => {
      const medicamentoRef = item.medicamento_Id as ReferenciaMedicamento;
      const medicamentoId = this.normalizeId(medicamentoRef);
      const medicamentoNombre =
        item.medicamento?.trim() ||
        (typeof medicamentoRef === 'object' ? (medicamentoRef?.nombre?.trim() ?? '') : '');

      return {
        ...item,
        medicamento_Id: medicamentoId,
        medicamento: medicamentoNombre,
        // Antes de separar la entrega se cobraba toda la cantidad recetada.
        cantidadEntregada: item.cantidadEntregada === undefined ? (item.cantidad ?? 1) : item.cantidadEntregada,
      };
    });
    const cobros = (atencion.cobros ?? []).map((item) => {
      const cargoAdicionalRef = item.cargoAdicional_Id as ReferenciaCargoAdicional;
      const cargoAdicionalId = this.normalizeId(cargoAdicionalRef);
      const cargoAdicionalNombre =
        item.tipo?.trim() ||
        (typeof cargoAdicionalRef === 'object' ? (cargoAdicionalRef?.nombre?.trim() ?? '') : '');

      return {
        ...item,
        cargoAdicional_Id: cargoAdicionalId,
        tipo: cargoAdicionalNombre,
      };
    });

    return {
      ...atencion,
      ficha_Id: this.normalizeId(ficha),
      tipoAtencion_Id: this.normalizeId(tipoAtencionRef),
      tipoAtencion:
        atencion.tipoAtencion?.trim() ||
        (typeof tipoAtencionRef === 'object' ? (tipoAtencionRef?.nombre?.trim() ?? '') : ''),
      fichaNombre: atencion.fichaNombre?.trim() || this.getNombre(ficha),
      fichaTutorNombre:
        atencion.fichaTutorNombre?.trim() || this.getNombreCompletoDesdeFicha(ficha),
      fichaEspecieNombre:
        atencion.fichaEspecieNombre?.trim() || this.getEspecieNombreDesdeFicha(ficha),
      procedimientos,
      recetas,
      cobros,
    };
  }

  private unwrapSingleAtencionResponse(resp: AtencionResponse, fallbackError: string): IAtencion {
    if (resp.error || !resp.data || Array.isArray(resp.data)) {
      throw new Error(resp.mensaje || fallbackError);
    }

    return this.normalizeAtencion(resp.data);
  }

  obtenerPorEmpresa(empresaId: string): Observable<IAtencion[]> {
    return this.http
      .get<AtencionResponse | IAtencion[]>(`${this.baseUrl}/empresa/${empresaId}`)
      .pipe(
        map((resp) => {
          if (Array.isArray(resp)) {
            return resp.map((atencion) => this.normalizeAtencion(atencion));
          }

          return Array.isArray(resp.data)
            ? resp.data.map((atencion) => this.normalizeAtencion(atencion))
            : [];
        }),
      );
  }

  obtenerPorFicha(fichaId: string): Observable<IAtencion[]> {
    return this.http
      .get<AtencionResponse>(`${this.baseUrl}/ficha/${fichaId}`)
      .pipe(
        map((resp) =>
          Array.isArray(resp.data)
            ? resp.data.map((atencion) => this.normalizeAtencion(atencion))
            : [],
        ),
      );
  }

  obtenerPorId(id: string): Observable<IAtencion | null> {
    return this.http
      .get<AtencionResponse>(`${this.baseUrl}/${id}`)
      .pipe(
        map((resp) =>
          resp.data && !Array.isArray(resp.data) ? this.normalizeAtencion(resp.data) : null,
        ),
      );
  }

  obtenerVacunasProximas(empresaId: string, dias = 30): Observable<IVacunaProxima[]> {
    return this.http
      .get<AtencionResponse & { data: IVacunaProxima[] }>(`${this.baseUrl}/vacunas/proximas`, {
        params: { empresa_Id: empresaId, dias },
      })
      .pipe(map((resp) => (Array.isArray(resp.data) ? resp.data : [])));
  }

  marcarVacunaNotificada(atencionId: string, vacunaIndex: number): Observable<IAtencion | null> {
    return this.http
      .put<AtencionResponse>(`${this.baseUrl}/vacunas/${atencionId}/${vacunaIndex}/notificar`, {})
      .pipe(map((resp) => (resp.data && !Array.isArray(resp.data) ? resp.data : null)));
  }

  crear(atencion: Partial<IAtencion>): Observable<IAtencion> {
    return this.http
      .post<AtencionResponse>(this.baseUrl, atencion)
      .pipe(
        map((resp) => this.unwrapSingleAtencionResponse(resp, this.defaultSaveError)),
      );
  }

  actualizar(id: string, atencion: Partial<IAtencion>): Observable<IAtencion> {
    return this.http
      .put<AtencionResponse>(`${this.baseUrl}/${id}`, atencion)
      .pipe(
        map((resp) => this.unwrapSingleAtencionResponse(resp, this.defaultSaveError)),
      );
  }

  eliminar(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  emitirDocumento(
    id: string,
    payload: {
      contenidoBase64: string;
      nombreArchivo: string;
      destinatarioEmail?: string;
    },
  ): Observable<IDocumentoClinico> {
    return this.http
      .post<ApiResponse<{ documento?: IDocumentoClinico }>>(`${this.baseUrl}/${id}/documentos/emitir`, {
        tipo: 'RECETA_INDICACIONES',
        mimeType: 'application/pdf',
        ...payload,
      })
      .pipe(
        map((resp) => {
          if (resp.error || !resp.data?.documento) {
            throw new Error(resp.mensaje || 'No se pudo emitir el documento.');
          }
          return resp.data.documento;
        }),
      );
  }

  listarDocumentos(id: string): Observable<IDocumentoClinico[]> {
    return this.http
      .get<ApiResponse<IDocumentoClinico[] | null>>(`${this.baseUrl}/${id}/documentos`)
      .pipe(
        map((resp) => (resp.error || !Array.isArray(resp.data) ? [] : resp.data)),
      );
  }
}
