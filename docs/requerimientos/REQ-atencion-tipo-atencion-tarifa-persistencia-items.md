# [REQ] Atención: tipo de atención, tarifa base y persistencia de items clínicos

- Estado: Borrador para análisis y corrección
- Versión: 0.1
- Fecha: 2026-12-21
- Repositorio objetivo: `fpv-lavet` (UI clínica)
- Repositorio relacionado: `bpg-lavetOnline` (validación y persistencia de contrato)

## 1) Incidencia reportada

En edición/registro de atención se observa:

1. Al seleccionar **Tipo de Atención**, cambia el nombre mostrado pero el campo **Valor de consulta / tarifa base** no actualiza correctamente.
2. Al guardar, los bloques de detalle clínico/costos (vacunas, insumos, exámenes, procedimientos, recetas, cargos adicionales) no se reflejan correctamente en la atención guardada (totales en $0 o datos incompletos/incorrectos).

## 2) Objetivo

Asegurar que el flujo de Atención mantenga consistencia entre:

- selección de tipo de atención,
- cálculo de tarifa base y total,
- persistencia de items clínicos/cobro,
- y visualización posterior de datos guardados.

## 3) Análisis técnico inicial (base código actual)

### 3.1 Frontend (fpv-lavet)

- El selector de tipo de atención en [atencion-form.html](C:/proyectos/Proyecto-lavetOnline/fpv-lavet/src/app/features/veterinaria/atenciones/atencion-form.html) usa `ngModelChange` para invocar `seleccionarTipoAtencion`.
- En [seleccionarTipoAtencion](C:/proyectos/Proyecto-lavetOnline/fpv-lavet/src/app/features/veterinaria/atenciones/atencion-form.ts:1047) la tarifa base se mantiene desde la atención original cuando coincide el `tipoAtencion_Id`, lo que puede conservar valores históricos (incluido 0) en vez de refrescar tarifa vigente del catálogo.
- Los totales por sección se calculan localmente desde `atencionModel` en [atencion-form.ts](C:/proyectos/Proyecto-lavetOnline/fpv-lavet/src/app/features/veterinaria/atenciones/atencion-form.ts).

### 3.2 Backend (bpg-lavetOnline)

- En [atencion.controller.ts](C:/proyectos/Proyecto-lavetOnline/bpg-lavetOnline/src/modules/atencion/atencion.controller.ts), creación y modificación reconstruyen datos (`tipoAtencion`, `insumos`, `examenes`, `procedimientos`, `recetas`, `cobros`) según catálogos activos y recalculan `resumenCobro`.
- Si un item llega sin identificador válido o fuera de catálogo, puede ser normalizado/excluido o quedar con montos distintos al frontend.

## 4) Alcance funcional requerido

1. **Tipo de atención y tarifa base**
   - Al cambiar tipo de atención, debe actualizarse siempre `tipoAtencion_Id`, `tipoAtencion` y `tarifaBase` con datos válidos del catálogo activo.
   - El texto de valor (ej. “Valor de consulta”) y el monto deben quedar sincronizados con el tipo seleccionado.

2. **Persistencia de detalle clínico/costos**
   - Deben guardarse correctamente los items agregados/editados en:
     - vacunas,
     - insumos,
     - exámenes,
     - procedimientos,
     - recetas,
     - cargos adicionales.
   - Al reabrir la atención, deben mostrarse los mismos items y montos esperados según reglas vigentes.

3. **Resumen de cobro**
   - `valorTotal` y `resumenCobro` deben ser consistentes con tarifa base + subtotales de secciones + descuentos.

4. **Manejo de validaciones y errores**
   - Si un item no cumple contrato (IDs inválidos, catálogos inactivos, etc.), debe mostrarse error explícito y no dar impresión de guardado correcto.

## 5) Criterios de aceptación

1. Al seleccionar un tipo de atención con tarifa base > 0, el campo de valor cambia inmediatamente al monto esperado.
2. Al cambiar entre dos tipos distintos, la tarifa base y total se recalculan sin requerir cerrar/reabrir modal.
3. Al guardar una atención con al menos un item en cada sección (vacunas/insumos/exámenes/procedimientos/recetas/cobros), al recargar la atención los items persisten con sus campos clave y montos.
4. Los encabezados de secciones (totales) reflejan valores no-cero cuando existen items con costo/precio.
5. El backend conserva coherencia entre `tipoAtencion_Id`, `tipoAtencion`, `tarifaBase`, `valorTotal`, `resumenCobro`.
6. Cuando exista inconsistencia de catálogo/ID, el usuario recibe mensaje claro y la operación no se confirma como exitosa.

## 6) Plan mínimo de validación

### Escenario A: Tipo de atención
- Abrir una atención en edición.
- Cambiar tipo de atención a uno con tarifa conocida.
- Verificar actualización inmediata de etiqueta y monto de tarifa base.

### Escenario B: Persistencia items
- Agregar/modificar al menos un item en cada sección de detalle.
- Guardar.
- Reabrir misma atención.
- Verificar que items y subtotales se mantengan correctamente.

### Escenario C: Datos inválidos
- Intentar guardar con item inválido (según reglas del contrato).
- Verificar mensaje de error explícito y sin falso positivo de guardado.

## 7) Riesgos/dependencias

- Dependencia de catálogos activos por empresa (tipo atención, exámenes, procedimientos, medicamentos, tipos de cobro, inventario).
- Riesgo de desalineación frontend/backend si nombres/IDs no se normalizan de la misma forma.

## 8) Fuera de alcance

- No incluye rediseño visual completo del modal de atención.
- No incluye cambios de reglas de negocio ajenas al flujo de atención clínica y su cobro asociado.
