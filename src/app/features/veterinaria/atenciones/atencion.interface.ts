export interface IVacunaAplicada {
  vacuna_Id?: string;
  nombre?: string;
  dosis?: string;
  costo?: number;
}

export interface IInsumoUtilizado {
  insumo_Id?: string;
  nombre?: string;
  cantidad?: number;
  costoUnitario?: number;
}

export interface IAtencion {
  _id?: string;
  mascota_Id: string;
  mascotaNombre?: string;
  propietario_Id: string;
  propietarioNombre?: string;
  empresa_Id: string;
  fechaAtencion?: string;
  tipoAtencion: string;
  motivo?: string;
  diagnostico?: string;
  tratamiento?: string;
  valorTotal?: number;
  vacunas?: IVacunaAplicada[];
  insumos?: IInsumoUtilizado[];
  estado: 'Activo' | 'Borrado';
  usuarioCrea_id: string;
  fechaHora_Crea?: Date;
  usuarioModifica_id?: string;
  fechaHora_Modifica?: Date;
}
