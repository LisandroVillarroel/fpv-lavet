# 🚀 PASO 3.5: Arquitecto Frontend + Arquitecto Backend Creados

**Fecha:** 2026-12-15  
**Estado:** ✅ Completado  
**Archivos Creados:** 2 arquitectos  

---

## ✅ Lo que se creó

### 1️⃣ **Arquitecto Frontend** 🏗️ 
**Archivo:** `.github/agents/arquitecto-frontend.agent.md`  
**Tamaño:** 19.9 KB

**Responsabilidades:**
- Recibe análisis del Analista
- Diseña estructura jerárquica de componentes Angular
- Especifica servicios HTTP (métodos, entrada, salida)
- Define tipos TypeScript (sin `any`)
- Propone patrones (Reactive Forms, OnPush, RxJS, Error Handling)
- Crea/valida contrato OpenAPI (si es API)
- Mapea casos de error
- Genera documento de diseño técnico en `docs/disenos-tecnicos/frontend/<id>-<titulo>.md`

**Entrada:** Documento de análisis (requisitos validados + dominio)  
**Salida:** Diseño técnico con estructura de componentes, servicios, tipos, patrones

**Validaciones:**
- ✅ Componentes jerarquizados (Page → Feature → Shared)
- ✅ Servicios HTTP especificados (métodos, entrada, salida)
- ✅ Tipos TypeScript documentados
- ✅ OpenAPI spec validado (si aplica)
- ✅ Patrones identificados
- ✅ Manejo de errores mapeado

---

### 2️⃣ **Arquitecto Backend** 🏗️
**Archivo:** `.github/agents/arquitecto-backend.agent.md`  
**Tamaño:** 23.7 KB

**Responsabilidades:**
- Recibe análisis del Analista
- Diseña modelos Mongoose (esquemas + índices)
- Especifica rutas Express y controladores HTTP
- Diseña servicios (lógica de negocio + reglas de negocio)
- Especifica validaciones Zod DTOs
- Crea/valida contrato OpenAPI EXACTO (single source of truth)
- Mapea reglas de negocio R001-R005 en código
- Genera documento de diseño técnico en `docs/disenos-tecnicos/backend/<id>-<titulo>.md`

**Entrada:** Documento de análisis (requisitos validados + dominio)  
**Salida:** Diseño técnico con modelos, rutas, servicios, validaciones, OpenAPI spec

**Validaciones:**
- ✅ Modelos Mongoose diseñados (esquemas + índices)
- ✅ Rutas/Controllers especificados
- ✅ Validaciones Zod documentadas
- ✅ OpenAPI spec EXACTO (frontend lo lee)
- ✅ Índices de BD identificados
- ✅ Reglas de negocio R001-R005 mapeadas

---

## 🔄 Flujo Completo (Pasos 1-3.5)

```
Usuario → GitHub Issue / Conversación / .prompt.md
   ↓
🎭 ORQUESTADOR MASTER (Paso 3)
├─ Clasifica solicitud
├─ Crea plan de 6 fases
└─ Delega al Analista
   ↓
📋 ANALISTA (Paso 3)
├─ Extrae RF-NNN, CA-NNN
├─ Valida contra dominio
├─ Identifica dependencias
└─ Genera: docs/analisis-tareas/<id>-<titulo>.md
   ↓
   ┌─────────────────────────────────────────┐
   │      FASE 2: DISEÑO (Paralelo)          │
   ├─────────────────────────────────────────┤
   │                                         │
   │  🏗️ ARQUITECTO FRONTEND (Paso 3.5)      │  🏗️ ARQUITECTO BACKEND (Paso 3.5)
   │  • Componentes Angular                 │   • Modelos Mongoose
   │  • Servicios HTTP                      │   • Rutas Express
   │  • Tipos TypeScript                    │   • Controladores
   │  • Patrones                            │   • Servicios + Reglas
   │  • OpenAPI spec                        │   • Validaciones Zod
   │  • Error handling                      │   • OpenAPI spec (EXACTO)
   │                                         │
   │  Salida:                                │   Salida:
   │  docs/disenos-tecnicos/frontend/...    │   docs/disenos-tecnicos/backend/...
   │                                         │
   └─────────────────────────────────────────┘
   ↓
   ✅ Ambos diseños listos (coordinados via OpenAPI spec)
   ↓
   ⏳ FASE 3: Implementación (Paralelo) → Dev Angular + Dev Node.js
   ↓
   ⏳ FASE 4: Validación (Paralelo) → QA Frontend + QA Backend
   ↓
   ⏳ FASE 5: Revisión → Revisor
   ↓
   ⏳ FASE 6: Retrospectiva → Equipo
```

---

## 📊 Componentes del Arquitecto Frontend

### Estructura de Componentes (Jerárquica)
```
App (Root)
├── Layout
└── Router
    └── Feature Module (ej: Payments)
        ├── Page Component (payment-form.page.ts)
        │   └── Coordina workflow
        ├── Feature Components:
        │   ├── payment-form.component.ts (Form principal)
        │   ├── payment-discount-selector.component.ts (Descuentos)
        │   └── payment-summary.component.ts (Resumen)
        └── Shared Components (Material, globales)
            ├── MatFormField, MatInput
            ├── MatSelect, MatButton, MatCard
            └── Etc.
```

### Servicios HTTP Especificados
```
payment.service.ts
├── createPayment() → POST /api/v1/payments
├── validateDiscount() → GET /api/v1/payments/validate-discount
└── getAttention() → GET /api/v1/atenciones/:id
```

### Modelos TypeScript
```typescript
// Request Models
interface CreatePaymentRequest { ... }
interface DiscountInput { ... }

// Response Models
interface PaymentResponse { ... }
interface DiscountResponse { ... }

// Enums
enum MetodoPago { EFECTIVO, TARJETA, TRANSFERENCIA }
enum EstadoPago { PENDIENTE, COMPLETADO, RECHAZADO, CANCELADO }

// View Models
interface PaymentFormViewModel { ... }
```

### Patrones Propuestos
- Reactive Forms (FormBuilder, validators)
- OnPush Change Detection (eficiencia)
- RxJS Observables + async pipe
- Interceptor de errores centralizado
- Validación con Zod

---

## 📊 Componentes del Arquitecto Backend

### Modelos Mongoose
```
Payment (colección)
├── atencionId (ref → Attention)
├── montoBase, descuentos[], montoFinal
├── metodoPago (efectivo/tarjeta/transferencia)
├── estado (pendiente/completado/rechazado/cancelado)
├── Índices: atencionId+estado, estado, creadoEn

Discount (colección)
├── codigo (unique)
├── tipo (porcentaje/fijo), valor
├── Índices: codigo+activo
```

### Rutas Express
```
POST /api/v1/payments
  → createPayment(req, res)
  
GET /api/v1/payments/validate-discount?codigo=X&monto_base=Y
  → validateDiscount(req, res)
  
GET /api/v1/payments/:paymentId
  → getPayment(req, res)
```

### Controladores
```
PaymentController
├── createPayment(req, res) → 201 / 400 / 404 / 500
├── validateDiscount(req, res) → 200 / 400 / 422
└── getPayment(req, res) → 200 / 404 / 500
```

### Servicios (Lógica de Negocio)
```
PaymentService
├── createPaymentAsync()
│   • Validar atención existe
│   • Aplicar descuentos (R002, R003)
│   • Calcular montoFinal (R001)
│   • Crear Payment
│   • Incrementar contadores de descuentos
├── validateDiscountAsync()
│   • Validar vigencia (R001)
│   • Validar límite de usos
│   • Validar monto mínimo (R003)
│   • Calcular monto descuento
└── getPaymentByIdAsync()
```

### Validaciones Zod
```typescript
CreatePaymentDTO
├── atencion_id: uuid
├── monto_final: positive number
├── metodo_pago: enum
└── descuentos[]: array of {...}

ValidateDiscountDTO
├── codigo: string
└── monto_base: positive number
```

### Contrato OpenAPI (EXACTO)
```yaml
openapi: 3.0.3

paths:
  /payments:
    post:
      requestBody: CreatePaymentRequest
      responses:
        "201": PaymentResponse
        "400": ValidationError
        
  /payments/validate-discount:
    get:
      parameters: [codigo, monto_base]
      responses:
        "200": DiscountResponse
```

---

## 🎓 Ejemplo: Módulo de Pagos

### Paso 1: Orquestador Clasifica
```
Solicitud: "Crear módulo de pagos con descuentos"
Clasificación: Feature, Ambos, Alta complejidad, Urgencia media
Plan: 6 fases, Timeline: 2-4 días
```

### Paso 2: Analista Extrae Requisitos
```
docs/analisis-tareas/pago-001-payment-module.md
├── RF-001: Formulario pago (frontend)
├── RF-002: Endpoint POST /api/v1/payments (backend)
├── RF-003: Validar descuentos (backend)
├── CA-001: Form muestra monto correcto
├── CA-002: Descuento se aplica según R002, R003
├── CA-003: Pago se registra en BD
├── CA-004: Recibo se envía por email
├── Dominio: ✅ Pago, Descuento, Atención
├── Dependencias: Atención debe existir
└── ADR: Usar OpenAPI para contrato
```

### Paso 3.5a: Arquitecto Frontend Diseña
```
docs/disenos-tecnicos/frontend/pago-001-payment-form.md
├── Componentes:
│   ├── PaymentFormPage (página)
│   ├── PaymentForm (formulario)
│   ├── PaymentDiscountSelector (selector descuentos)
│   └── PaymentSummary (resumen)
├── Servicios:
│   ├── createPayment() → POST /api/v1/payments
│   ├── validateDiscount() → GET /api/v1/payments/validate-discount
│   └── getAttention() → GET /api/v1/atenciones/:id
├── Tipos TypeScript:
│   ├── CreatePaymentRequest
│   ├── PaymentResponse
│   └── PaymentFormViewModel
└── Patrones:
    ├── Reactive Forms con validaciones
    ├── OnPush Change Detection
    └── RxJS Observables
```

### Paso 3.5b: Arquitecto Backend Diseña
```
docs/disenos-tecnicos/backend/pago-001-payment-module.md
├── Modelos:
│   ├── Payment schema (atencionId, montos, descuentos, estado)
│   └── Discount schema (codigo, tipo, valor, vigencia)
├── Rutas:
│   ├── POST /api/v1/payments
│   ├── GET /api/v1/payments/validate-discount
│   └── GET /api/v1/payments/:paymentId
├── Servicios:
│   ├── createPaymentAsync() (aplica R001-R003)
│   ├── validateDiscountAsync() (valida reglas)
│   └── getPaymentByIdAsync()
├── Validaciones Zod: DTOs tipados
├── OpenAPI spec EXACTO
└── Índices: atencionId+estado, estado, codigo+activo
```

### Paso 3.5c: Coordinación OpenAPI
```
Frontend lee: docs/contratos-api/pagos.openapi.yaml
Backend implementa: exactamente lo que especifica la OpenAPI
CI/CD valida: ambos implementan correctamente
```

---

## 📈 Estado de Implementación

| Paso | Componente | Estado | Archivo | KB |
|------|-----------|--------|---------|-----|
| ✅ 1 | Verificar estado | Completo | — | — |
| ✅ 2 | Crear estructura base | Completo | — | — |
| ✅ 3 | Orquestador Master | Completo | lavet-orchestrator-master.agent.md | 12.1 |
| ✅ 3 | Analista | Completo | analista.agent.md | 14.5 |
| ✅ 3.5 | **Arquitecto Frontend** | **✅ Completo** | **arquitecto-frontend.agent.md** | **19.9** |
| ✅ 3.5 | **Arquitecto Backend** | **✅ Completo** | **arquitecto-backend.agent.md** | **23.7** |
| ⏳ 4 | Dev Angular | Próximo | | |
| ⏳ 4 | Dev Node.js | Próximo | | |
| ⏳ 5 | QA Frontend/Backend | Próximo | | |
| ⏳ 6 | Revisor | Próximo | | |
| ⏳ 7 | Crear Skills | Después | | |
| ⏳ 8 | Crear Contrato OpenAPI Pagos | Después | | |
| ⏳ 9 | Ejecutar piloto | Futuro | | |

---

## 🚀 Próximos Pasos (Paso 4)

### Crear Desarrolladores

1. **Dev Angular** (fpv-lavet)
   - Recibe diseño del Arquitecto Frontend
   - Implementa componentes, servicios, tipos
   - Escribe tests con Vitest
   - Valida: lint, build, test
   - Abre PR

2. **Dev Node.js** (bpg-lavetOnline)
   - Recibe diseño del Arquitecto Backend
   - Implementa modelos, rutas, servicios
   - Implementa validaciones Zod
   - Escribe tests con Jest
   - Valida: lint, build, test, OpenAPI spec
   - Abre PR

**Importante:** Ambos trabajan en paralelo, coordinados por OpenAPI spec.

---

## 🎯 Resumen Ejecutivo

**Paso 3.5 Completado:** ✅

Creamos 2 arquitectos que coordinan via OpenAPI:

**Arquitecto Frontend** (19.9 KB):
- Diseña componentes jerárquicos
- Especifica servicios HTTP
- Define tipos TypeScript
- Propone patrones Angular
- Valida OpenAPI spec

**Arquitecto Backend** (23.7 KB):
- Diseña modelos Mongoose
- Especifica rutas Express
- Implementa reglas de negocio
- Especifica validaciones Zod
- Crea OpenAPI spec EXACTO

**Coordinación:**
- Ambos leen análisis del Analista
- Ambos crean diseños (paralelo)
- Ambos validan OpenAPI spec (single source of truth)
- Resultado: Implementación sin conflictos

---

## 📚 Referencias

### Documentos Críticos
- 🎭 Orquestador: `.github/agents/lavet-orchestrator-master.agent.md`
- 📋 Analista: `.github/agents/analista.agent.md`
- 🏗️ **Arquitecto Frontend:** `.github/agents/arquitecto-frontend.agent.md` ✅
- 🏗️ **Arquitecto Backend:** `.github/agents/arquitecto-backend.agent.md` ✅
- 📖 Glosario: `docs/dominio/glosario.md`
- 📋 Convenciones: `.github/copilot-instructions.md`

---

## 🎯 Ahora Podemos:

✅ Recibir solicitudes (Orquestador)  
✅ Analizar requisitos (Analista)  
✅ Diseñar frontend (Arquitecto Frontend)  
✅ Diseñar backend (Arquitecto Backend)  
⏳ Implementar (Dev Angular + Dev Node.js)  
⏳ Validar (QA Frontend + QA Backend)  
⏳ Revisar (Revisor)  
⏳ Mejorar (Retrospectiva)

---

**¿Lisandro, continuamos con Paso 4 (Crear Developers)?** 🚀
