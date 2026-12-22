export interface ICargoAdicional {
  _id?: string;
  nombre: string;
  descripcion?: string;
  empresa_Id: string;
  usuarioCrea_id: string;
  fechaHora_Crea?: Date;
  usuarioModifica_id?: string;
  fechaHora_Modifica?: Date;
  estado: 'Activo' | 'Borrado';
}
