export interface MenuItem {
  _id?: string;
  despliegaNombre: string;
  iconoNombre: string;
  route?: string;
  tipoPermiso?: string;
  orden?: number;
  indeterminate?: boolean;
  seleccionado?: boolean;
  children?: MenuItem[];
}
