export interface IFicha {
  _id?: string;
  tutor_Id: string;
  tutorNombre?: string;
  tutorRut?: string;
  empresa_Id: string;
  nombre: string;
  especie_Id: string;
  especieNombre?: string;
  raza_Id: string;
  razaNombre?: string;
  fechaNacimiento?: string;
  genero?: string;
  peso?: number;
  color?: string;
  observaciones?: string;
  estado: 'Activo' | 'Borrado';
  usuarioCrea_id: string;
  fechaHora_Crea?: Date;
  usuarioModifica_id?: string;
  fechaHora_Modifica?: Date;
}
