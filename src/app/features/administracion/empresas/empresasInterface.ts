import { MenuItem } from '@shared/interfaces/usuario.interface';

export interface EmpresaContacto {
  nombreContacto: string;
  emailContacto: string;
  telefonoContacto: string;
}

export type MedioPagoEmpresa = 'efectivo' | 'debito' | 'credito' | 'transferencia';

export interface EmpresaDatosGlobales {
  ivaPorcentaje?: number;
  descuentoTopePorcentaje?: number;
  descuentoTopeMonto?: number;
  MedioPago?: MedioPagoEmpresa[];
  Bancos?: string[];
}

export type TablaClonableEmpresa =
  | 'categorias'
  | 'examenes'
  | 'especies'
  | 'razas'
  | 'rolesVeterinario'
  | 'tiposVeterinario'
  | 'medicamentos'
  | 'procedimientos'
  | 'tiposAtencion'
  | 'tiposCatalogoClinico'
  | 'catalogosClinicos'
  | 'cargosAdicionales'
  | 'vacunas'
  | 'esquemasVacunas';

export type EstadoTablasEmpresa = Record<TablaClonableEmpresa, boolean>;

export interface Empresa {
  _id?: string;
  rutEmpresa: string;
  razonSocial: string;
  nombreFantasia: string;
  direccion: string;
  region: string;
  comuna: string;
  telefono: string;
  emailEmpresa: string;
  contacto: EmpresaContacto;
  tipoEmpresa: 'Laboratorio' | 'Veterinaria' | 'Administración';
  DatosGlobales?: EmpresaDatosGlobales;
  copiarDatosOrigen?: boolean;
  tablasACopiar?: TablaClonableEmpresa[];
  MenuItem: MenuItem[];
  estadoEmpresa: 'Activo' | 'Bloqueado';
  usuarioCrea?: string;
  usuarioModifica?: string;
  fechaHora_crea?: Date | string;
  fechaHora_modifica?: Date | string;
}

export interface RespuestaEmpresas {
  error: boolean;
  data: Empresa[];
  codigo: number;
  mensaje: string;
}
