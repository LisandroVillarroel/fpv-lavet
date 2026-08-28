export interface IHospitalizacion {
  _id?: string;
  atencionIngreso_Id: string;
  ficha_Id: string;
  empresa_Id: string;
  fechaIngreso: string;
  fechaEgreso?: string;
  estado: 'Activa' | 'Cerrada' | 'Borrado';
  box?: string;
  motivo?: string;
  observaciones?: string;
  usuarioCrea_id?: string;
  fechaHora_Crea?: Date;
  usuarioModifica_id?: string;
  fechaHora_Modifica?: Date;
}

export interface IEvolucionHospitalizacion {
  _id?: string;
  hospitalizacion_Id: string;
  empresa_Id: string;
  fechaHora: string;
  temperatura?: number;
  peso?: number;
  estadoPaciente?: string;
  observaciones?: string;
}
