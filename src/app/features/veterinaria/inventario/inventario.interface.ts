export interface IInventarioInsumo {
  _id?: string;
  insumo_Id: string;
  empresa_Id: string;
  stock: number;
  stockMinimo: number;
  costoUnitario: number;
  estado: 'Activo' | 'Borrado';
  insumo?: { codigo?: string; nombre?: string; precio?: number };
}

export interface IMovimientoInventario {
  _id?: string;
  inventarioInsumo_Id: string;
  insumo_Id: string;
  empresa_Id: string;
  tipo: 'Entrada' | 'Salida';
  cantidad: number;
  stockAnterior: number;
  stockPosterior: number;
  costoUnitario?: number;
  observacion?: string;
  fechaHora_Crea?: Date;
}
