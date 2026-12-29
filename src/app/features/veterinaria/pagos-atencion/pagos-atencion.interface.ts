export type MedioPagoAtencion = 'efectivo' | 'debito' | 'credito' | 'transferencia';

export interface IResumenCobroPago {
  subtotal?: number;
  descuentoTotal?: number;
  total?: number;
  pagado?: number;
  saldo?: number;
  estadoCobro?: 'Pendiente' | 'Parcial' | 'Pagado';
}

export interface IAtencionPago {
  _id?: string;
  ficha_Id: string;
  fichaNombre?: string;
  fechaAtencion?: string;
  tipoAtencion: string;
  snapshotClinico?: {
    profesional?: {
      nombre?: string;
    };
  };
  tarifaBase?: number;
  valorTotal?: number;
  insumos?: Array<{
    nombre?: string;
    cantidad?: number;
    costoUnitario?: number;
  }>;
  examenes?: Array<{
    nombre?: string;
    precio?: number;
  }>;
  procedimientos?: Array<{
    nombre?: string;
    cantidad?: number;
    precioUnitario?: number;
    subtotal?: number;
  }>;
  recetas?: Array<{
    medicamento?: string;
    cantidad?: number;
    precioUnitario?: number;
    subtotal?: number;
  }>;
  cobros?: Array<{
    tipo?: string;
    descripcion?: string;
    cantidad?: number;
    precioUnitario?: number;
    descuento?: number;
    subtotal?: number;
  }>;
  pagos?: Array<{
    fechaPago?: string;
    medioPago?: MedioPagoAtencion;
    usuarioCrea_id?: string | {
      nombres?: string;
      apellidoPaterno?: string;
      apellidoMaterno?: string;
    };
    numeroDocumento?: string;
    descuentoTipo?: 'ninguno' | 'porcentaje' | 'monto';
    descuentoValor?: number;
    descuentoMonto?: number;
    totalPagado?: number;
    datosTransaccionales?: {
      autorizacion?: string;
      banco?: string;
      comprobante?: string;
    };
  }>;
  resumenCobro?: IResumenCobroPago;
}

export interface IPagoAtencionPayload {
  medioPago: MedioPagoAtencion;
  numeroDocumento?: string;
  descuentoTipo?: 'ninguno' | 'porcentaje' | 'monto';
  descuentoValor?: number;
  datosTransaccionales?: {
    autorizacion?: string;
    referencia?: string;
    banco?: string;
    comprobante?: string;
  };
}

export interface IConfiguracionPagoEmpresa {
  ivaPorcentaje: number;
  mediosPago: MedioPagoAtencion[];
  bancos: string[];
}
