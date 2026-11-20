export interface IDosis {
  numeroDosis: number;
  mesesDesdePrimera: number;
  descripcion: string;
}

export interface IEsquemaVacuna {
  _id?: string;
  nombre: string;
  descripcion?: string;
  dosis: IDosis[];
  empresa_Id: string;
  estado?: 'Activo' | 'Borrado';
  usuarioCrea_id?: string;
  fechaHora_Crea?: Date | string;
  usuarioModifica_id?: string;
  fechaHora_Modifica?: Date | string;
}
