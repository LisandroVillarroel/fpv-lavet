# 🚀 PASO 4: Desarrolladores (Dev Angular + Dev Node.js) Creados

**Fecha:** 2026-12-15  
**Estado:** ✅ Completado  
**Archivos Creados:** 2 desarrolladores  

---

## ✅ Lo que se creó

### 1️⃣ **Dev Angular** 🚀
**Archivo:** `.github/agents/developer-angular.agent.md`  
**Tamaño:** 16.4 KB

**Responsabilidades:**
- Recibe diseño del Arquitecto Frontend
- Implementa componentes jerárquicos (Page → Feature → Shared)
- Implementa servicios HTTP tipados
- Implementa tipos TypeScript sin `any`
- Aplica patrones (Signal Forms, OnPush, RxJS)
- Escribe tests con Vitest + Testing Library
- Valida: lint, build, test (cobertura ≥80%)
- Abre PR con cambios

**8 Fases de Implementación:**
1. Preparar rama (git)
2. Crear estructura de carpetas
3. Crear modelos TypeScript
4. Crear servicios HTTP
5. Crear componentes
6. Crear tests unitarios
7. Validar localmente
8. Crear PR

**Entrada:** Documento de diseño en `docs/disenos-tecnicos/frontend/`  
**Salida:** Código + tests en rama feature + PR

---

### 2️⃣ **Dev Node.js** 🚀
**Archivo:** `.github/agents/developer-nodejs.agent.md`  
**Tamaño:** 20.8 KB

**Responsabilidades:**
- Recibe diseño del Arquitecto Backend
- Implementa modelos Mongoose (esquemas + índices)
- Implementa rutas Express + controladores
- Implementa servicios con lógica de negocio
- **Implementa reglas R001-R005 exactamente**
- Implementa validaciones Zod
- **Valida OpenAPI spec EXACTO** (single source of truth)
- Escribe tests con Jest + mocks
- Valida: lint, build, test (cobertura ≥80%)
- Abre PR con cambios

**9 Fases de Implementación:**
1. Preparar rama (git)
2. Crear modelos Mongoose (con índices)
3. Crear validaciones Zod
4. Crear servicios (implementan R001-R005)
5. Crear controladores (manejan errores)
6. Crear rutas Express
7. Crear tests unitarios
8. Validar localmente + OpenAPI exacto
9. Crear PR

**Entrada:** Documento de diseño en `docs/disenos-tecnicos/backend/`  
**Salida:** Código + tests en rama feature + PR

---

## 🔄 Flujo Completo (Pasos 1-4): Ahora Funcional

```
┌─────────────────────────────────────────────────────────────────┐
│                    ENTRADA DE SOLICITUD                         │
│  • GitHub Issue                                                 │
│  • Conversación directa con Copilot                             │
│  • Archivo .prompt.md en rama                                   │
│  • Rama git con convención                                      │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
        ┌──────────────────────────────────────┐
        │  🎭 ORQUESTADOR MASTER (Paso 3) ✅   │
        │  ├─ Clasifica solicitud              │
        │  ├─ Diseña plan de 6 fases          │
        │  └─ Delega al Analista               │
        └──────────────┬───────────────────────┘
                       ↓
           ┌───────────────────────────────────┐
           │  📋 ANALISTA (Paso 3) ✅          │
           │  ├─ Extrae RF-NNN                 │
           │  ├─ Especifica CA-NNN (BDD)       │
           │  ├─ Valida contra dominio         │
           │  └─ Genera: docs/analisis-tareas/ │
           └────────────┬──────────────────────┘
                        ↓
        ┌───────────────────────────────────────────┐
        │  FASE 2: DISEÑO (Paralelo) - Paso 3.5 ✅  │
        │                                           │
        │  🏗️ ARQUITECTO FRONTEND    🏗️ ARQUITECTO BACKEND
        │  • Componentes Angular     • Modelos Mongoose
        │  • Servicios HTTP          • Rutas Express
        │  • Tipos TypeScript        • Controladores
        │  • Patrones Angular        • Servicios + Reglas
        │  • OpenAPI (cliente)       • Validaciones Zod
        │  • Manejo de errores       • OpenAPI (servidor)
        │  • Documento de diseño     • Reglas de negocio
        │                            • Índices de BD
        │                            • Documento de diseño
        └───────────────────────────────────────────┘
                           ↓
        ┌───────────────────────────────────────────┐
        │  FASE 3: IMPLEMENTACIÓN (Paralelo) - Paso 4 ✅
        │                                           │
        │  💻 DEV ANGULAR            💻 DEV NODE.JS │
        │  • Componentes             • Modelos       │
        │  • Servicios + Tests       • Controllers   │
        │  • Validaciones            • Servicios     │
        │  • 8 fases                 • Tests         │
        │  • npm lint ✓              • npm lint ✓   │
        │  • npm build ✓             • npm build ✓  │
        │  • npm test ✓              • npm test ✓   │
        │  • PR abierto              • OpenAPI exacto
        │                            • PR abierto
        │                                           │
        │  ⏳ Ambos esperando revisión              │
        └───────────────┬───────────────────────────┘
                        ↓
        ┌───────────────────────────────────────────┐
        │  FASE 4: VALIDACIÓN (Paralelo) - Paso 5   │
        │  🧪 QA Frontend ⏳  🧪 QA Backend ⏳     │
        │  • Criterios CA-NNN                       │
        │  • Integración                            │
        │  • Casos edge                             │
        └───────────────┬───────────────────────────┘
                        ↓
              ┌──────────────────────────┐
              │  FASE 5: REVISIÓN        │
              │  🔍 REVISOR ⏳           │
              │  • Coherencia F ↔ B     │
              │  • OpenAPI exacto       │
              │  • Calidad de código    │
              │  • Approve / Comment    │
              └──────────────┬───────────┘
                             ↓
                   ┌──────────────────────┐
                   │  MERGE + DEPLOY      │
                   │  ✓ Ambos repos OK   │
                   │  ✓ CI/CD validado   │
                   │  ✓ Feature activo   │
                   └──────────────────────┘
                             ↓
         ┌────────────────────────────────────────┐
         │  FASE 6: RETROSPECTIVA (Equipo)        │
         │  📚 • ¿Qué funcionó?                   │
         │  📚 • ¿Qué mejorar?                    │
         │  📚 • Lecciones → Instrucciones        │
         │  📚 • Factory se mejora a sí misma     │
         └────────────────────────────────────────┘
```

---

## 📊 Componentes de Dev Angular

### Estructura de Carpetas
```
src/app/payments/
├── pages/
│   └── payment.page.ts              # Página contenedora
├── components/
│   ├── payment-form.component.ts    # Formulario principal
│   ├── payment-summary.component.ts # Resumen
│   └── discount-selector.component.ts
├── services/
│   └── payment.service.ts           # HTTP service
├── models/
│   └── payment.ts                   # Tipos TypeScript
├── payment.module.ts                # Feature module
└── *.spec.ts                        # Tests
```

### Fases de Implementación
1. **Preparar rama** → git checkout -b feat/pago-001
2. **Crear carpetas** → mkdir -p src/app/payments/{pages,components,services,models}
3. **Crear tipos** → interfaces, enums, DTOs
4. **Crear servicios** → HttpClient, métodos HTTP tipados
5. **Crear componentes** → Signal Forms (`@angular/forms/signals`), OnPush, RxJS
6. **Crear tests** → Vitest + Testing Library
7. **Validar** → npm lint, npm build, npm test
8. **Crear PR** → descripción + cambios listos

### Convenciones Angular
- ✅ Signal Forms (`form`, `FormField`, validadores de `@angular/forms/signals`)
- ✅ OnPush Change Detection
- ✅ Async pipe con observables
- ✅ Tipos TypeScript sin `any`
- ✅ Tests Vitest + Testing Library
- ✅ Error handling centralizado

---

## 📊 Componentes de Dev Node.js

### Estructura de Carpetas
```
src/
├── models/
│   ├── payment.ts                   # Mongoose schema
│   └── discount.ts
├── validations/
│   └── payment.zod.ts               # Zod schemas (DTOs)
├── services/
│   └── payment.service.ts           # Lógica + R001-R005
├── controllers/
│   └── payment.controller.ts        # Request handlers
├── routes/
│   ├── payment.routes.ts
│   └── index.ts
└── test/
    └── payment.test.ts              # Jest tests
```

### Fases de Implementación
1. **Preparar rama** → git checkout -b feat/pago-001
2. **Crear modelos** → Mongoose schemas + índices
3. **Crear validaciones** → Zod DTOs
4. **Crear servicios** → Lógica de negocio + R001-R005
5. **Crear controladores** → Request handlers + error handling
6. **Crear rutas** → Express routes exactas según OpenAPI
7. **Crear tests** → Jest + mocks
8. **Validar** → npm lint, npm build, npm test, OpenAPI exacto
9. **Crear PR** → descripción + cambios listos

### Reglas de Negocio Implementadas
- ✅ **R001:** Valor = base + ajustes - descuentos (nunca negativo)
- ✅ **R002:** Descuentos acumulables: fijos primero, luego %
- ✅ **R003:** Descuento no reduce por debajo de mínimo
- ✅ **R004:** Cancelación dentro de 24hs = 80% reembolso; después = 0%
- ✅ **R005:** Reembolso en método original

### Convenciones Node.js
- ✅ Mongoose con índices
- ✅ Validaciones Zod
- ✅ Servicios con lógica
- ✅ Controladores con error handling
- ✅ Tipos TypeScript sin `any`
- ✅ Tests Jest + mocks

---

## 🔄 Coordinación Frontend ↔ Backend

Ambos developers trabajan **en paralelo**, coordinados por:

### **1. OpenAPI Spec como Single Source of Truth**
```yaml
# docs/contratos-api/schemas/pagos.openapi.yaml

paths:
  /api/v1/payments:
    post:
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreatePaymentRequest'
      responses:
        "201":
          description: Pago creado
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/PaymentResponse'

  /api/v1/payments/validate-discount:
    get:
      parameters:
        - name: codigo
          in: query
          required: true
        - name: monto_base
          in: query
          required: true
      responses:
        "200":
          description: Validación completada
```

**Frontend:**
- Lee OpenAPI spec
- Mockea respuestas mientras backend se desarrolla
- Implementa servicios exactamente como especifica

**Backend:**
- Implementa exactamente lo que especifica OpenAPI
- Controllers responden con estructura exacta

### **2. Tipos TypeScript = DTOs Zod**

Frontend (TypeScript):
```typescript
export interface CreatePaymentRequest {
  atencion_id: string;
  monto_base: number;
  monto_final: number;
  metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia';
}
```

Backend (Zod):
```typescript
export const CreatePaymentDTO = z.object({
  atencion_id: z.string().uuid(),
  monto_base: z.number().positive(),
  monto_final: z.number().positive(),
  metodo_pago: z.enum(['efectivo', 'tarjeta', 'transferencia'])
});
```

**Resultado:** Tipos exactos en ambos lados

### **3. Validaciones Compartidas**

Todas las validaciones desde OpenAPI spec:
- Tipos requeridos
- Enums fijos
- Límites numéricos
- Formatos especiales

Ambos equipos implementan EXACTAMENTE lo mismo

---

## 📈 Estado de Implementación

| Paso | Componente | Estado | Archivo | KB |
|------|-----------|--------|---------|-----|
| ✅ 1 | Verificar estado | Completo | — | — |
| ✅ 2 | Crear estructura base | Completo | — | — |
| ✅ 3 | Orquestador Master | Completo | lavet-orchestrator-master.agent.md | 12.1 |
| ✅ 3 | Analista | Completo | analista.agent.md | 14.5 |
| ✅ 3.5 | Arquitecto Frontend | Completo | arquitecto-frontend.agent.md | 19.9 |
| ✅ 3.5 | Arquitecto Backend | Completo | arquitecto-backend.agent.md | 23.7 |
| ✅ 4 | **Dev Angular** | **✅ Completo** | **developer-angular.agent.md** | **16.4** |
| ✅ 4 | **Dev Node.js** | **✅ Completo** | **developer-nodejs.agent.md** | **20.8** |
| ⏳ 5 | QA Frontend | Próximo | | |
| ⏳ 5 | QA Backend | Próximo | | |
| ⏳ 5 | Revisor | Próximo | | |
| ⏳ 6 | Crear 10 Skills | Después | | |
| ⏳ 7 | Crear Contrato OpenAPI Pagos | Después | | |
| ⏳ 8 | Ejecutar piloto | Futuro | | |

---

## 🚀 Próximos Pasos (Paso 5)

### Crear QA + Revisor

**QA Frontend** (fpv-lavet)
- Recibe código del Dev Angular
- Valida criterios CA-NNN
- Prueba componentes manualmente
- Verifica casos edge + validaciones
- Genera reporte

**QA Backend** (bpg-lavetOnline)
- Recibe código del Dev Node.js
- Valida OpenAPI spec EXACTO
- Prueba endpoints
- Verifica reglas R001-R005
- Genera reporte

**Revisor** (fpv-lavet, revisa ambos)
- Revisa PRs de ambos stacks
- Valida coherencia Frontend ↔ Backend
- Verifica OpenAPI exacto
- Aprueba o pide cambios
- Autoriza merge

---

## 🎓 Resumen Ejecutivo

**Paso 4 Completado:** ✅

Creamos 2 desarrolladores que implementan en paralelo:

**Dev Angular** (16.4 KB):
- 8 fases de implementación
- Componentes jerárquicos
- Servicios HTTP tipados
- Tests con Vitest
- Validaciones locales
- PR listo para revisar

**Dev Node.js** (20.8 KB):
- 9 fases de implementación
- Modelos Mongoose con índices
- Servicios + R001-R005
- Validaciones Zod
- Tests con Jest
- OpenAPI spec exacto
- PR listo para revisar

**Coordinación:**
- Ambos leen mismo OpenAPI spec
- Frontend mockea mientras Backend desarrolla
- Tipos exactos en ambos lados
- Merge solo si ambos coinciden perfectamente

---

## 📊 Progreso General

```
Paso 1: Verificar estado                    ✅ 100%
Paso 2: Crear estructura base               ✅ 100%
Paso 3: Orquestador Master + Analista       ✅ 100%
Paso 3.5: Arquitecto Frontend + Backend     ✅ 100%
Paso 4: Dev Angular + Dev Node.js           ✅ 100%

TOTAL COMPLETADO: 50% 🎉
```

---

## 🎯 Ahora Podemos:

✅ Recibir solicitudes (Orquestador)  
✅ Analizar requisitos (Analista)  
✅ Diseñar frontend (Arquitecto Frontend)  
✅ Diseñar backend (Arquitecto Backend)  
✅ Implementar frontend (Dev Angular)  
✅ Implementar backend (Dev Node.js)  
⏳ Validar criterios (QA Frontend + QA Backend)  
⏳ Revisar coherencia (Revisor)  
⏳ Mejorar factory (Retrospectiva)

---

**¿Lisandro, continuamos con Paso 5 (QA + Revisor)?** 🚀

Próximos 1-2 pasos estarían listos en 2-3 horas de trabajo.
