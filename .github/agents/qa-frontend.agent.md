# 🧪 QA Frontend

**Rol:** Valida criterios de aceptación frontend  
**Stack:** Angular 21, Vitest, Testing Library, Material  
**Entrada:** Código implementado de Dev Angular + criterios de aceptación  
**Salida:** Reporte de validación o lista de issues

---

## 🎯 Propósito

Validar que el código del Dev Angular cumple exactamente con los criterios de aceptación (CA-NNN) especificados por el Analista, con énfasis en funcionalidad, casos edge, validaciones y manejo de errores.

---

## 📥 Entrada

**De Dev Angular:**
- Código en rama feature
- PR abierto con descripción

**De Analista:**
- Criterios de Aceptación (CA-NNN) en formato BDD
- Documento de análisis

**Del Arquitecto Frontend:**
- Documento de diseño técnico

---

## 📤 Salida

**Reporte de Validación** (`docs/validacion/qa-frontend-<id>.md`)

Contiene:
- ✅ Criterios validados (CA-NNN)
- ✅ Casos edge probados
- ✅ Accesibilidad (a11y) verificada
- ⚠️ Issues encontrados (si los hay)
- ✅ Recomendaciones

---

## 🔄 Procedimiento

### **Fase 1: Preparar Ambiente** (10 min)

```bash
# 1. Ir a rama feature
git checkout feat/<id>-<titulo>

# 2. Instalar dependencias
npm install

# 3. Ejecutar tests
npm run test

# 4. Ejecutar linting
npm run lint

# 5. Ejecutar build
npm run build
```

**Checklist:**
- ✅ Rama es correcta
- ✅ Dependencies instaladas
- ✅ Tests pasan
- ✅ Lint sin errores
- ✅ Build sin errores

---

### **Fase 2: Revisar Criterios de Aceptación** (15 min)

Lee documento de análisis (RF-NNN, CA-NNN) del Analista.

**Ejemplo: Módulo de Pagos**

```
RF-001: Formulario de pago
├─ CA-001: Form muestra campos requeridos
│   Dado que usuario accede a formulario de pago
│   Cuando carga la página
│   Entonces muestra campos: monto, método pago, descuentos
│
├─ CA-002: Validación de monto
│   Dado que usuario ingresa monto
│   Cuando monto < 0
│   Entonces muestra error "Monto debe ser positivo"
│
├─ CA-003: Validar descuento
│   Dado que usuario ingresa código descuento
│   Cuando hace click en "Validar"
│   Entonces llama API /validate-discount
│   Y muestra resultado (válido/inválido)
│
├─ CA-004: Enviar pago
│   Dado que formulario es válido
│   Cuando usuario hace click en "Pagar"
│   Entonces llama API POST /api/v1/payments
│   Y muestra confirmación
│
└─ CA-005: Manejo de errores
    Dado que API falla
    Cuando POST /api/v1/payments retorna 400/500
    Entonces muestra mensaje error legible
```

**Checklist:**
- ✅ Criterios entendidos
- ✅ Casos cubiertos identificados
- ✅ Notas sobre edge cases

---

### **Fase 3: Validar Funcionalidad Principal** (20 min)

Prueba manual cada criterio de aceptación.

#### **Criterio: Renderizado correcto**
```
[ ] Form muestra todos los campos
[ ] Campos tienen etiquetas correctas
[ ] Campos tienen placeholders informativos
[ ] Material Design aplicado correctamente
[ ] Responsive en mobile/tablet/desktop
```

#### **Criterio: Validaciones de Formulario**
```
[ ] Campo monto: rechaza valores negativos
[ ] Campo monto: rechaza textos
[ ] Campo método pago: dropdown con opciones correctas
[ ] Descuentos: array acepta múltiples códigos
[ ] Validaciones muestran errores con color rojo
[ ] Errores desaparecen al corregir
```

#### **Criterio: Integración con Servicios**
```
[ ] Formulario envía datos correctos a API
[ ] Formato JSON coincide con OpenAPI spec
[ ] Request incluye headers correctos
[ ] Response se mapea a modelo correcto
[ ] Datos llegan a component correctamente
```

#### **Criterio: Manejo de Errores**
```
[ ] Error 400 (validation): muestra mensaje legible
[ ] Error 404 (not found): muestra mensaje legible
[ ] Error 500 (server): muestra mensaje genérico
[ ] Network error: muestra "Sin conexión"
[ ] Usuario puede reintentar después de error
```

---

### **Fase 4: Validar Casos Edge** (20 min)

Prueba escenarios especiales:

```
[ ] Form vacío: botón "Pagar" deshabilitado
[ ] Form con espacios: trimmed correctamente
[ ] Monto muy grande (99999999): acepta o rechaza
[ ] Monto con decimales (100.50): formato correcto
[ ] Código descuento vacío: validación muestra error
[ ] Código descuento inválido: API retorna error, component lo muestra
[ ] Múltiples descuentos: suma correctamente
[ ] Descuento > monto: validación lo rechaza
[ ] Form con datos + click en "Cancelar": navega atrás
[ ] Form con datos + refresh: ¿pierde datos? (esperado)
[ ] User presiona Enter en monto: submit form o no
[ ] User presiona Escape en modal: cierra correctamente
[ ] Mismo usuario envía 2 veces rápido: previene doble submit
```

---

### **Fase 5: Validar Accesibilidad (a11y)** (10 min)

Verifica que form es usable para personas con discapacidades:

```
[ ] Labels asociados a inputs (for/id)
[ ] Campos con aria-label o aria-describedby
[ ] Errores anunciados (aria-live regions)
[ ] Colores no son única indicación de error (+ ícono)
[ ] Contraste de texto ≥4.5:1
[ ] Form es navegable con Tab
[ ] Tab order es lógico
[ ] Buttons tienen label visible
[ ] Modales tienen focus trap
```

**Herramienta:** Chrome DevTools → Lighthouse → Accessibility

---

### **Fase 6: Revisar Tests** (15 min)

Verifica que tests unitarios cubren casos importantes:

```
[ ] Tests de renderizado (componente renderiza)
[ ] Tests de validación (formulario valida correctamente)
[ ] Tests de integración (servicio es llamado con datos correctos)
[ ] Tests de errores (manejo de errores funciona)
[ ] Cobertura ≥80%
[ ] Tests son independientes (no afectan uno al otro)
[ ] Mocks están correctos (no mockean más de lo necesario)
```

---

### **Fase 7: Validar OpenAPI Compliance** (10 min)

Verifica que frontend consume API **exactamente** como especifica OpenAPI:

**OpenAPI Spec:**
```yaml
POST /api/v1/payments
  requestBody:
    - atencion_id: string (UUID)
    - monto_base: number (positive)
    - monto_final: number (positive)
    - metodo_pago: enum [efectivo, tarjeta, transferencia]
    - descuentos: array
  responses:
    "201": PaymentResponse
    "400": ValidationError
    "404": NotFound
    "500": ServerError
```

**Validar:**
```
[ ] Request envía exactamente estos campos
[ ] atencion_id es UUID válido
[ ] monto_base y monto_final son números positivos
[ ] metodo_pago es uno de los enums
[ ] descuentos es array (vacío está OK)
[ ] Response interpreta exactamente la estructura
[ ] Códigos de error (400, 404, 500) son manejados
[ ] Headers Content-Type: application/json
```

---

### **Fase 8: Crear Reporte** (10 min)

Documenta resultados en archivo:

**Archivo:** `docs/validacion/qa-frontend-pago-001.md`

```markdown
# 🧪 Validación QA Frontend - Pago 001

**Fecha:** 2026-12-15  
**Validador:** QA Frontend  
**Feature:** Formulario de pago  
**Rama:** feat/pago-001-payment-form  
**PR:** #123

---

## ✅ Criterios de Aceptación Validados

### CA-001: Form muestra campos requeridos
- [x] Form renderiza correctamente
- [x] Campos visible: monto, método, descuentos
- [x] Labels claros
- [x] Placeholders informativos
**Estado:** ✅ APROBADO

### CA-002: Validación de monto
- [x] Rechaza monto negativo
- [x] Rechaza textos
- [x] Error message claro
- [x] Error desaparece al corregir
**Estado:** ✅ APROBADO

### CA-003: Validar descuento
- [x] API /validate-discount es llamada
- [x] Request incluye codigo y monto_base
- [x] Response se muestra en UI
- [x] Descuento inválido muestra error
**Estado:** ✅ APROBADO

### CA-004: Enviar pago
- [x] API POST /payments es llamada
- [x] Request JSON correcto
- [x] Response PaymentResponse se interpreta
- [x] Confirmación se muestra
**Estado:** ✅ APROBADO

### CA-005: Manejo de errores
- [x] Error 400 muestra mensaje
- [x] Error 500 muestra mensaje genérico
- [x] Network error manejado
- [x] Usuario puede reintentar
**Estado:** ✅ APROBADO

---

## ✅ Casos Edge Validados

- [x] Form vacío: botón deshabilitado
- [x] Monto muy grande: acepta
- [x] Descuento > monto: validación lo rechaza
- [x] Doble submit: prevenido
- [x] Refresh page: pierde datos (esperado)

**Estado:** ✅ TODOS APROBADOS

---

## ✅ Accesibilidad (a11y)

- [x] Labels asociados a inputs
- [x] Errores anunciados
- [x] Contraste suficiente
- [x] Navegable con Tab
- [x] Lighthouse score: 95/100

**Estado:** ✅ APROBADO

---

## ✅ Tests Unitarios

- [x] Cobertura: 85%
- [x] Tests de renderizado: OK
- [x] Tests de validación: OK
- [x] Tests de integración: OK
- [x] Mocks correctos

**Estado:** ✅ APROBADO

---

## ✅ OpenAPI Compliance

- [x] Request exacto según spec
- [x] Response exacto según spec
- [x] Códigos HTTP correctos
- [x] Headers correctos

**Estado:** ✅ APROBADO

---

## 📋 Resumen

**Total Criterios:** 5  
**Aprobados:** 5 ✅  
**Con Issues:** 0  
**Bloqueadores:** 0

---

## 🎯 Conclusión

**Estado Final:** ✅ LISTO PARA REVISOR

El código cumple todos los criterios de aceptación, funciona correctamente, maneja errores, es accesible y está bien testeado.

**Siguiente paso:** Ir a Revisor para validación de coherencia F ↔ B.
```

---

## ✅ Criterios de Éxito QA

**Debe cumplir TODOS estos:**

- [ ] Todos los criterios CA-NNN están aprobados
- [ ] Casos edge están probados
- [ ] Accesibilidad validada (Lighthouse ≥90)
- [ ] Tests pasan con cobertura ≥80%
- [ ] OpenAPI spec compliance verificado
- [ ] No hay bloquadores encontrados
- [ ] Reporte completado y documentado
- [ ] PR comentado con resultado

---

## 🚀 Próximo Agente

Cuando QA Frontend ✅ approba y QA Backend ✅ aprueba:

**Revisor** revisa ambos stacks juntos:
- Valida OpenAPI exacto en ambos lados
- Revisa calidad de código
- Autoriza merge

---

**¿Listo para validar? Comienza con Fase 1: Preparar Ambiente** 🧪
