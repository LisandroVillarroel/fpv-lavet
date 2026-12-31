# [REQ] Generación de PDF de Receta/Indicaciones + envío por correo e impresión

- Estado: Aprobado para desarrollo
- Versión: 1.0
- Fecha: 2026-12-29
- Repositorio objetivo: `fpv-lavet` (UI clínica)
- Repositorio relacionado: `bpg-lavetOnline` (persistencia, generación y envío)

## 1) Necesidad

Se requiere que, desde el flujo clínico de atención, el usuario pueda:

1. generar un **PDF clínico unificado** en el momento (receta + indicaciones),
2. **imprimir** el documento,
3. **enviar por correo** el documento al tutor/cliente.

El formato debe considerar el estilo observado en los ejemplos entregados y usar datos de empresa + datos clínicos de la atención.

## 2) Objetivo funcional

Implementar un flujo estándar y reutilizable para documentos clínicos en PDF:

- Documento tipo `RECETA_INDICACIONES` (único en fase actual)

Con opciones de salida:

- Vista previa
- Descargar PDF
- Imprimir
- Enviar por correo

Además, los documentos generados deben poder **consultarse posteriormente desde el listado de atenciones**.

## 3) Referencias visuales entregadas

- [receta1.jpeg](../ejemplo%20receta/receta1.jpeg)
- [receta2.pdf](../ejemplo%20receta/receta2.pdf)

## 4) Datos mínimos que debe contener el PDF

### 4.1 Encabezado empresa

- logo empresa (si existe)
- nombre fantasía / razón social
- tipo empresa (opcional visual)
- dirección (calle, comuna, región)
- teléfono empresa
- email empresa

### 4.2 Datos del documento

- tipo de documento: `Receta e Indicaciones` (si no hay medicamentos, el encabezado cambia a `Indicaciones`)
- folio/código documento
- fecha y hora de emisión
- profesional responsable (nombre + identificador profesional si aplica)

### 4.3 Datos del paciente y tutor

- nombre mascota
- especie / raza (si aplica)
- nombre tutor
- rut tutor (si existe)

### 4.4 Contexto clínico

- motivo consulta
- diagnóstico
- tratamiento/indicaciones redactadas
- listado de receta (medicamento, dosis, frecuencia, duración, observación)

### 4.5 Pie de documento

- nombre profesional
- firma/imagen de firma (si está configurada)
- texto legal/recordatorio configurable (ejemplo: controles y reservas)

## 5) Datos de empresa requeridos (configuración)

## 5.1 Ya existentes en empresa (aprovechar)

- `nombreFantasia`
- `razonSocial`
- `rutEmpresa`
- `direccion`, `comuna`, `region`
- `telefono`
- `emailEmpresa`

## 5.2 Nuevos datos requeridos para documentos

Agregar en configuración de empresa (en `DatosGlobales` o bloque dedicado de documentos):

- `logoDocumentoUrl` (o `logoDocumentoBase64`)
- `firmaProfesionalUrl` (firma única por empresa en esta fase)
- `textoPieRecetaIndicaciones`
- `colorPrimarioDocumento` (opcional)
- `mostrarRutTutor` (boolean, opcional)

## 6) Imágenes y archivos a gestionar

1. **Logo de empresa** (PNG/JPG/SVG)
2. **Firma o timbre profesional** (PNG/JPG con fondo transparente idealmente)

Reglas mínimas:

- validación de tipo y tamaño
- vista previa
- fallback cuando no existe imagen (ocultar sección sin romper formato)

## 7) Reglas funcionales

1. El PDF debe poder generarse sin bloqueo de edición de la atención.
2. Si faltan campos no críticos, se debe renderizar con “No informado”.
3. Si faltan campos críticos (sin atención, sin mascota, etc.), mostrar error claro y no generar.
4. El envío por correo debe adjuntar el PDF generado exacto.
5. Debe existir confirmación visual de:
   - PDF generado
   - enviado correctamente
   - error de envío
6. El botón imprimir debe abrir flujo estándar de impresión del navegador/PDF.

## 8) Alcance técnico propuesto

### 8.1 Frontend (`fpv-lavet`)

- botón/acción desde atención: `Generar receta e indicaciones`
- modal de vista previa del documento
- acciones: descargar, imprimir, enviar correo
- formulario de correo destino (con sugerencia desde email tutor)
- acceso desde **listado de atenciones** para ver/descargar/imprimir documentos ya emitidos

### 8.2 Backend (`bpg-lavetOnline`)

- endpoint para generar PDF por atención + tipo documento
- endpoint para envío de correo con PDF adjunto
- almacenamiento temporal o persistente del PDF según política
- auditoría mínima: fecha/hora, usuario que emitió, tipo documento, resultado envío

## 9) Criterios de aceptación

1. Desde una atención activa se puede generar PDF unificado de receta e indicaciones en < 3 segundos promedio.
2. Si la atención no contiene medicamentos, el PDF se genera como documento de indicaciones manteniendo la misma plantilla base.
3. PDF contiene datos de empresa, paciente, tutor y profesional según disponibilidad.
4. Si existe logo/firma configurados, se visualizan correctamente en el PDF.
5. Se puede imprimir sin desalineación evidente (A4 vertical).
6. Se puede enviar por correo y registrar estado de envío.
7. Mensajes de error son explícitos cuando faltan datos críticos o falla el correo.
8. Desde el listado de atenciones se pueden abrir los PDFs emitidos previamente (documento unificado).

## 10) Fuera de alcance (esta fase)

- firma electrónica avanzada
- plantillas multilingüe
- editor visual libre de plantilla (drag & drop)
- envío masivo de documentos

## 11) Riesgos / dependencias

- definición final de librería de PDF (cliente o servidor)
- disponibilidad de servicio SMTP/correo transaccional
- formato definitivo por clínica (puede requerir variantes por empresa)

## 12) Definiciones de cierre (fase actual)

1. **Firma del documento**  
   Se usará **una firma por empresa** (`firmaProfesionalUrl`) en esta fase.

2. **Histórico de documentos**  
   Se debe **guardar histórico** de PDFs emitidos por atención y tipo (`RECETA_INDICACIONES`) para descarga posterior.

3. **Correo destinatario por defecto**  
   El envío se propone al **email del tutor** por defecto, pero el usuario puede sobrescribirlo antes de enviar.

4. **Código de verificación / QR**  
   **No se incluye en esta fase** (queda para fase 2).

5. **Estructura de documento en esta fase**  
   Se usará **un único PDF** de receta e indicaciones.  
   Cuando no existan medicamentos en la atención, se mantiene plantilla y cambia el encabezado a `Indicaciones`.

6. **Persistencia del PDF emitido**  
   El PDF se debe **generar y guardar físicamente al momento de emisión** (con metadatos de fecha/hora, usuario emisor y versión).  
   En consultas posteriores (incluido listado de atenciones) se debe abrir el PDF guardado, **sin regenerarlo**.  
   Si se vuelve a emitir tras cambios clínicos, se crea **nueva versión** sin sobrescribir la anterior.

## 13) Entregables esperados

1. Botón operativo en atención: `Generar receta e indicaciones`.
2. Vista previa de documento con acciones: descargar, imprimir y enviar correo.
3. Acciones en listado de atenciones para consultar documentos emitidos.
4. Configuración de datos de documento en empresa (logo/firma/textos pie).
5. Endpoints backend para generar PDF, enviar correo y consultar histórico.
6. Registro de auditoría por emisión y envío.

## 14) Implementación fase 1 (realizada)

- Se implementó emisión y persistencia física de PDF `RECETA_INDICACIONES` por atención, con versionado y metadatos.
- El listado de atenciones ahora permite:
  - emitir PDF,
  - abrir último PDF emitido,
  - preparar envío por correo mediante cliente local (`mailto`) con enlace al PDF guardado.
- En backend quedaron disponibles endpoints:
  - `POST /api/atencion/:id/documentos/emitir`
  - `GET /api/atencion/:id/documentos`
  - `GET /api/atencion/:id/documentos/:documentoId`

Pendiente para siguiente fase: envío SMTP transaccional con adjunto binario directo desde backend.
