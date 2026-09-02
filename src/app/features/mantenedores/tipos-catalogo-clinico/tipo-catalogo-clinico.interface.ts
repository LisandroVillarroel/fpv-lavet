export interface ITipoCatalogoClinico {
  _id?: string;
  codigo: string;
  nombre: string;
  descripcion?: string;
  empresa_Id: string;
  estado: 'Activo' | 'Borrado';
  usuarioCrea_id?: string;
  fechaHora_Crea?: Date;
  usuarioModifica_id?: string;
  fechaHora_Modifica?: Date;
}
