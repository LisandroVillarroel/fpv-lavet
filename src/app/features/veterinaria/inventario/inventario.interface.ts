export interface ICategoriaProducto {
  _id?: string;
  nombre: string;
  descripcion?: string;
  empresa_Id: string;
  estado: 'Activo' | 'Borrado';
}

export interface IArticuloInventario {
  _id?: string;
  categoriaProducto_Id: string;
  nombreProducto: string;
  empresa_Id: string;
  cantidad: number;
  stockMinimo: number;
  costoUnitario?: number;
  precioVenta?: number;
  observacion?: string;
  estado: 'Activo' | 'Borrado';
  usuarioCrea_id?: string;
  fechaHora_Crea?: Date;
  usuarioModifica_id?: string;
  fechaHora_Modifica?: Date;
  categoriaProducto?: { _id?: string; nombre?: string };
}

export interface IMovimientoArticulo {
  _id?: string;
  articuloInventario_Id: string;
  empresa_Id: string;
  tipo: 'Entrada' | 'Salida';
  cantidad: number;
  cantidadAnterior: number;
  cantidadPosterior: number;
  motivo?: string;
  observacion?: string;
  usuarioCrea_id?: string;
  fechaHora_Crea?: Date;
}

// Mantener interfaces antiguas para compatibilidad temporal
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
