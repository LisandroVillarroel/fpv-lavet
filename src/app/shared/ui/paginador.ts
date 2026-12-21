import { MatPaginatorIntl } from '@angular/material/paginator';

export const paginadorEnEspanol = {
  provide: MatPaginatorIntl,
  useFactory: () => {
    const etiquetas = new MatPaginatorIntl();
    etiquetas.itemsPerPageLabel = 'Registros por página';
    etiquetas.firstPageLabel = 'Primera página';
    etiquetas.previousPageLabel = 'Página anterior';
    etiquetas.nextPageLabel = 'Página siguiente';
    etiquetas.lastPageLabel = 'Última página';
    etiquetas.getRangeLabel = (indice, tamano, registros) => {
      if (!registros || !tamano) return '0-0 de 0';
      const paginas = Math.ceil(registros / tamano);
      const actual = Math.min(indice + 1, paginas);
      return `${actual}-${actual} de ${paginas}`;
    };
    return etiquetas;
  },
};
