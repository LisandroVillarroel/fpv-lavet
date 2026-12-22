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
  valorTotal?: number;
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
