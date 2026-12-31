export interface IVacunaAplicada {
  vacuna_Id?: string;
  nombre?: string;
  dosis?: string;
  costo?: number;
  numeroDosis?: number;
  fechaAplicacion?: string;
  mesesSiguiente?: number;
  proximaFechaDosis?: string;
  notificoTutor?: boolean;
}

export interface IInsumoUtilizado {
  articuloInventario_Id?: string;
  insumo_Id?: string;
  nombre?: string;
  cantidad?: number;
  costoUnitario?: number;
}

export interface IExamenAplicado {
  examen_Id?: string;
  nombre?: string;
  estado?: 'Pendiente' | 'En proceso' | 'Informado';
  resultado?: string;
  precio?: number;
}

export interface IProcedimientoAplicado {
  procedimiento_Id?: string;
  nombre?: string;
  cantidad?: number;
  precioUnitario?: number;
  subtotal?: number;
}

export interface IRecetaAplicada {
  medicamento_Id?: string;
  medicamento?: string;
  dosis?: string;
  frecuencia?: string;
  duracionDias?: number;
  cantidad?: number;
  cantidadEntregada?: number | null;
  precioUnitario?: number;
  subtotal?: number;
}

export interface ICobroAplicado {
  cargoAdicional_Id?: string;
  tipo?: string;
  descripcion?: string;
  cantidad?: number;
  precioUnitario?: number;
  descuento?: number;
  subtotal?: number;
}

export interface IResumenCobro {
  subtotal?: number;
  descuentoTotal?: number;
  total?: number;
  pagado?: number;
  saldo?: number;
  estadoCobro?: 'Pendiente' | 'Parcial' | 'Pagado';
}

export interface ISnapshotClinico {
  mascota?: { id?: string; nombre?: string; especie?: string; raza?: string };
  tutor?: { id?: string; nombre?: string; rut?: string };
  profesional?: { id?: string; nombre?: string };
}

export interface IDocumentoClinico {
  _id?: string;
  tipo: 'RECETA_INDICACIONES';
  version: number;
  nombreArchivo: string;
  rutaArchivo: string;
  urlArchivo: string;
  mimeType: string;
  tamanoBytes: number;
  hashSha256: string;
  destinatarioEmail?: string;
  fechaEmision?: string;
}

export interface IAtencion {
  _id?: string;
  ficha_Id: string;
  tipoAtencion_Id?: string;
  tarifaBase?: number;
  fichaNombre?: string;
  fichaTutorNombre?: string;
  fichaEspecieNombre?: string;
  empresa_Id: string;
  fechaAtencion?: string;
  tipoAtencion: string;
  motivo_Id?: string;
  motivo?: string;
  diagnostico_Id?: string;
  diagnostico?: string;
  tratamiento?: string;
  valorTotal?: number;
  vacunas?: IVacunaAplicada[];
  insumos?: IInsumoUtilizado[];
  examenes?: IExamenAplicado[];
  procedimientos?: IProcedimientoAplicado[];
  recetas?: IRecetaAplicada[];
  cobros?: ICobroAplicado[];
  resumenCobro?: IResumenCobro;
  documentosClinicos?: IDocumentoClinico[];
  snapshotClinico?: ISnapshotClinico;
  estado: 'Activo' | 'Borrado';
  usuarioCrea_id: string;
  fechaHora_Crea?: Date;
  usuarioModifica_id?: string;
  fechaHora_Modifica?: Date;
}

export interface ITipoAtencionCatalogo {
  _id: string;
  nombre: string;
  descripcion?: string;
}
