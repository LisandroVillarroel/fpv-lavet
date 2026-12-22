import { MenuItem } from '@shared/interfaces/usuario.interface';
import { EmpresaDatosGlobales, TablaClonableEmpresa } from './empresasInterface';

export interface IEmpresaFormulario {
  _id?: string;
  rutEmpresa: string;
  razonSocial: string;
  nombreFantasia: string;
  direccion: string;
  region: string;
  comuna: string;
  telefono: string;
  emailEmpresa: string;
  contacto: {
    nombreContacto: string;
    emailContacto: string;
    telefonoContacto: string;
  };
  tipoEmpresa: 'Laboratorio' | 'Veterinaria' | 'Administración';
  DatosGlobales?: EmpresaDatosGlobales;
  copiarDatosOrigen?: boolean;
  tablasACopiar?: TablaClonableEmpresa[];
  MenuItem: MenuItem[];
  estadoEmpresa: 'Activo' | 'Bloqueado';
}
