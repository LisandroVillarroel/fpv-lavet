# 📂 Documentación de Fábrica

Esta carpeta agrupa toda la documentación operativa de la fábrica para mantener la raíz del proyecto limpia.

## Inicio rápido

1. `guias/INDICE-DOCUMENTOS.md`
2. `estado/ESTADO-FABRICA.md`
3. `guias/GUIA-NAVEGACION.md`

## Estructura

- `guias/`: navegación e índice
- `estado/`: estado actual de la fábrica
- `pasos/`: resúmenes por fase
- `reportes/`: análisis y reportes ejecutivos
- `mejoras/`: propuestas puntuales
- `estrategia/`: material estratégico (PDF)

## Estándar frontend vigente

- Angular 21 con enfoque Signal-first.
- Formularios nuevos o modificados deben implementarse con **Signal Forms** (`@angular/forms/signals`).
- No se debe incorporar `FormGroup`, `FormControl` ni `FormBuilder` en nuevas implementaciones.
