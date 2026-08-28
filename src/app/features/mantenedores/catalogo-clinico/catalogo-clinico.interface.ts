export type CatalogoClinicoTipo = 'MOTIVO_CONSULTA' | 'DIAGNOSTICO' | 'VACUNA' | 'INSUMO';

export interface ICatalogoClinico {
  _id?: string;
  tipo: CatalogoClinicoTipo;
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
