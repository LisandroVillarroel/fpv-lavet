export interface ITipoCatalogoClinicoRef {
  _id: string;
  codigo: string;
  nombre: string;
}

export function obtenerIdTipoCatalogo(tipo: ICatalogoClinico['tipoCatalogoClinico_Id'] | undefined) {
  return typeof tipo === 'string' ? tipo : tipo?._id;
}

export interface ICatalogoClinico {
  _id?: string;
  tipoCatalogoClinico_Id: string | ITipoCatalogoClinicoRef;
  codigo: string;
  nombre: string;
  descripcion?: string;
  precio?: number;
  empresa_Id: string;
  estado: 'Activo' | 'Borrado';
  usuarioCrea_id?: string;
  fechaHora_Crea?: Date;
  usuarioModifica_id?: string;
  fechaHora_Modifica?: Date;
}
