import { Signal, effect, untracked } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';

export function crearTablaPaginada<T>(registros: Signal<T[]>): MatTableDataSource<T> {
  const tabla = new MatTableDataSource<T>();
  effect(() => {
    const filas = registros();
    untracked(() => {
      tabla.data = filas;
    });
  });
  return tabla;
}
