# 🏭 Fábrica de Software LavetOnline - Paso 2: Estructura Base Creada

**Fecha:** 2026-12-15  
**Estado:** ✅ Completado

---

## 📋 Resumen

Se ha creado la estructura base de la **Fábrica de Software con IA** para LavetOnline. Esta estructura permite:

✅ **Coordinación clara** entre frontend (fpv-lavet) y backend (bpg-lavetOnline)  
✅ **Convenciones compartidas** (naming, testing, validación)  
✅ **Documentación centralizada** (glosario, contratos API, arquitectura)  
✅ **Procedimientos reutilizables** (skills para ambos stacks)  
✅ **Especialización de agentes** (roles definidos, responsabilidades claras)

---

## 📂 Estructura Creada

### En **fpv-lavet** (Frontend Angular)

```
.github/
├── copilot-instructions.md          ✅ Reglas globales + convenciones
├── agents/
│   └── README.md                    ✅ 6 agentes a crear (Orquestador, Analista, etc.)
└── skills/
    └── README.md                    ✅ 5 skills para Angular

docs/
├── arquitectura/
│   └── README.md                    ✅ Decisiones arquitectónicas (ADRs)
├── dominio/
│   └── glosario.md                  ✅ Conceptos de negocio (Atención, Pago, etc.)
└── contratos-api/
    └── README.md                    ✅ OpenAPI specs para coordinación
```

### En **bpg-lavetOnline** (Backend Node.js)

```
.github/
├── copilot-instructions.md          ✅ Reglas backend + convenciones
├── agents/
│   └── README.md                    ✅ 3 agentes backend a crear
└── skills/
    └── README.md                    ✅ 5 skills para Node.js

docs/
├── dominio/
│   └── glosario.md                  ✅ Referencia al glosario maestro (compartido)
└── contratos-api/
    └── README.md                    ✅ Implementación de OpenAPI specs
```

---

## 🎯 Componentes Creados

### 1. **Instrucciones Globales** (`.github/copilot-instructions.md`)

📍 **fpv-lavet:**
- Naming conventions (TypeScript, Angular, Commits)
- Calidad de código (lint, build, test)
- Validaciones obligatorias
- Coordinación Frontend-Backend (OpenAPI)
- Estructura de carpetas
- Comunicación agente-agente
- Documentación de decisiones (ADRs)
- Flujo de desarrollo

📍 **bpg-lavetOnline:**
- Convenciones específicas Node.js (rutas, controllers, services)
- Calidad backend (linting, build, testing)
- Integración con OpenAPI contracts
- Convenciones MongoDB + Mongoose
- Seguridad (JWT, validación)
- Testing (Jest + Supertest)

### 2. **Documentación de Dominio** (`docs/dominio/glosario.md`)

📍 **fpv-lavet** (maestro):
- 5 conceptos: Atención, Tipo de Atención, Paciente, Pago, Descuento
- 1 concepto: Usuario
- 5 reglas de negocio (Valor, Descuentos, Límites, Cancelación, Reembolso)
- 2 flujos principales (Crear Atención+Pago, Aplicar Descuento)

📍 **bpg-lavetOnline** (referencia):
- Link al glosario maestro
- Extracto de conceptos clave para backend

### 3. **Contratos API** (`docs/contratos-api/`)

📍 **fpv-lavet:**
- README explicando propósito y uso
- Plantilla de contrato OpenAPI 3.0
- Instrucciones para frontend y backend
- Versionado de contratos

📍 **bpg-lavetOnline:**
- README complementario
- Referencia a contratos en fpv-lavet

### 4. **Arquitectura** (`docs/arquitectura/`)

📍 **fpv-lavet:**
- README con estructura de ADRs
- Plantilla para crear nuevas decisiones arquitectónicas
- 5 ADRs pendientes a crear

### 5. **Agentes** (`.github/agents/README.md`)

📍 **fpv-lavet** (6 agentes):
1. 🎭 Orquestador Master → Coordinador
2. 📋 Analista → Extrae requisitos
3. 🏗️ Arquitecto Frontend → Diseña solución
4. 💻 Dev Angular → Implementa
5. 🧪 QA → Valida criterios
6. 🔍 Revisor → Aprueba código

📍 **bpg-lavetOnline** (3 agentes):
1. 🏗️ Arquitecto Backend → Diseña solución
2. 💻 Dev Node.js → Implementa
3. 🧪 QA Backend → Valida

### 6. **Skills** (`.github/skills/README.md`)

📍 **fpv-lavet** (5 skills):
1. crear-formulario-angular
2. consumir-api
3. crear-tests-vitest
4. aplicar-material-design
5. generar-documentacion-adr

📍 **bpg-lavetOnline** (5 skills):
1. crear-endpoint-express
2. crear-modelo-mongoose
3. implementar-autenticacion
4. crear-tests-jest
5. generar-documentacion-adr

---

## 🔄 Flujo Completo (Multi-Repositorio)

```
GitHub Issue / .prompt.md
        ↓
   Orquestador (fpv-lavet)
        ↓
   ┌──┴──┬─────────────────┐
   ↓     ↓                 ↓
Analista Arquitecto    Arquitecto
(fpv)   Frontend       Backend
        (fpv)          (bpg)
        ↓              ↓
   Dev Angular    Dev Node.js
        ↓              ↓
   QA Frontend    QA Backend
        ↓              ↓
   Revisor (fpv-lavet + bpg-lavetOnline coordinados)
        ↓
    Merge + Retrospectiva
```

---

## 📊 Estado de Implementación

| Componente | fpv-lavet | bpg-lavetOnline | Estado |
|-----------|-----------|-----------------|---------|
| Instrucciones Globales | ✅ | ✅ | Completo |
| Glosario Dominio | ✅ | ✅ | Completo |
| Contratos API | ✅ | ✅ | Framework listo |
| Arquitectura (ADRs) | ✅ | — | Framework listo |
| Agentes README | ✅ | ✅ | Estructura lista |
| Skills README | ✅ | ✅ | Estructura lista |
| **Agentes implementados** | ⏳ | ⏳ | Próximo paso |
| **Skills implementados** | ⏳ | ⏳ | Próximo paso |
| **Validaciones CI/CD** | ⏳ | ⏳ | Futuro |

---

## 🚀 Próximos Pasos

### **Paso 3: Crear Primer Agente (Orquestador Master)**
Será el coordinador principal que:
- Recibe solicitudes (Issue, conversación, .prompt.md)
- Planifica workflow
- Delega a agentes especializados
- Coordina frontend + backend

### **Paso 4: Crear Primeros 3 Skills Reutilizables**
Recomendación por prioridad:
1. **crear-formulario-angular** (frontend)
2. **crear-endpoint-express** (backend)
3. **crear-tests-vitest/jest** (ambos)

### **Paso 5: Crear Contrato OpenAPI del Módulo de Pagos**
Será el test piloto que coordinará:
- Frontend: form de pago + consumo API
- Backend: endpoints de pago según contrato
- Validación: CI/CD verifica ambos implementan contrato

---

## 📚 Archivos Clave Creados

| Archivo | Líneas | Propósito |
|---------|--------|-----------|
| `fpv-lavet/.github/copilot-instructions.md` | 320 | Reglas globales |
| `fpv-lavet/docs/dominio/glosario.md` | 230 | Conceptos negocio |
| `fpv-lavet/docs/contratos-api/README.md` | 180 | Framework OpenAPI |
| `fpv-lavet/docs/arquitectura/README.md` | 70 | Framework ADRs |
| `fpv-lavet/.github/agents/README.md` | 200 | Estructura agentes |
| `fpv-lavet/.github/skills/README.md` | 180 | Estructura skills |
| **bpg-lavetOnline/** | (análogo) | (análogo) |

---

## ✅ Validación de Paso 2

- [x] Carpetas base creadas en ambos proyectos
- [x] Instrucciones globales documentadas
- [x] Glosario de dominio completo
- [x] Framework de contratos API establecido
- [x] Framework de ADRs listo
- [x] Agentes documentados (roles, entrada, salida)
- [x] Skills documentados (propósito, uso)
- [x] Convenciones backend específicas incluidas
- [x] Flujo multi-repositorio clarificado

---

## 💡 Decisiones Clave Registradas

| Decisión | Rationale | Impacto |
|----------|-----------|---------|
| OpenAPI como contrato | Frontend/Backend coordinan antes de implementar | Evita integraciones fallidas |
| Glosario compartido | Una fuente de verdad para dominio | Ambos stacks entienden igual |
| Agentes especializados | Cada agente hace lo que sabe mejor | Mejor calidad, menos errores |
| Skills reutilizables | Procedimientos probados, aplicables a múltiples tareas | Consistencia, rapidez |
| ADRs como registro | Documentar por qué, no solo qué | Facilita evolución futura |

---

## 🎯 ¿Qué Sigue?

**Lisandro, ¿pasamos al Paso 3?**

📋 **Paso 3: Crear Orquestador Master**
- Entry point para todas las solicitudes
- Coordinador de agentes
- Validador de flujo

🚀 ¿Listo para continuar?
