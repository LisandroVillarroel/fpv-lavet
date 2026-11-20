export interface ITipoVeterinario {
  _id?: string;
  descripcion: string;
  sigla: string;
  idEmpresa: string;
  usuarioCreo: string;
  fechaHora_crea?: Date;
  usuarioModifica?: string;
  fechaHora_modifica?: Date;
  estado: 'Activo' | 'Borrado';
}
