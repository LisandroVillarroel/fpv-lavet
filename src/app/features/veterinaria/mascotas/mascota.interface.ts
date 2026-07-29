export interface IMascota {
  _id?: string;
  propietario_Id: string;
  propietarioNombre?: string;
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
