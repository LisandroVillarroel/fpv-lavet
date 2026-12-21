# 📑 Índice Completo de Documentos - Fábrica LavetOnline

**Última Actualización:** 2026-12-15 (Paso 3.5)  
**Total Archivos:** 25  
**Total Líneas:** ~4,000  
**Total KB:** ~110

---

## 🏗️ Estructura Completa

### **fpv-lavet/** (Frontend Angular)

```
fpv-lavet/
├── .github/
│   ├── copilot-instructions.md          ✅ Reglas globales frontend
│   ├── agents/
│   │   ├── README.md                    ✅ Descripción de agentes
│   │   ├── lavet-orchestrator-master.agent.md  ✅ Orquestador
│   │   ├── analista.agent.md            ✅ Analista
│   │   ├── arquitecto-frontend.agent.md ✅ Arquitecto Frontend
│   │   ├── developer-angular.agent.md   ⏳ Por crear (Paso 4)
│   │   ├── qa-frontend.agent.md         ⏳ Por crear (Paso 5)
│   │   └── revisor.agent.md             ⏳ Por crear (Paso 5)
│   └── skills/
│       ├── README.md                    ✅ Descripción de skills
│       ├── crear-formulario-angular.skill.md           ⏳ Por crear
│       ├── consumir-api-con-tipos.skill.md             ⏳ Por crear
│       ├── crear-tests-vitest.skill.md                 ⏳ Por crear
│       ├── aplicar-material-design.skill.md            ⏳ Por crear
│       └── generar-adr.skill.md                        ⏳ Por crear
├── docs/
│   ├── dominio/
│   │   └── glosario.md                  ✅ Master glosario (6 conceptos + 5 reglas)
│   ├── contratos-api/
│   │   ├── README.md                    ✅ Framework OpenAPI
│   │   ├── schemas/
│   │   │   └── pagos.openapi.yaml       ⏳ Por crear (Paso 7)
│   │   │   └── atenciones.openapi.yaml  ⏳ Por crear
│   │   │   └── pacientes.openapi.yaml   ⏳ Por crear
│   │   └── v1/                          ⏳ Versiones
│   ├── arquitectura/
│   │   ├── README.md                    ✅ Framework ADRs
│   │   ├── ADR-001-contract-first.md    ⏳ Por crear
│   │   ├── ADR-002-openapi-sot.md       ⏳ Por crear
│   │   └── ADR-NNN-*.md                 ⏳ Futuras decisiones
│   └── disenos-tecnicos/
│       ├── frontend/                    ⏳ Diseños específicos
│       │   └── pago-001-payment-form.md ⏳ Por crear (Paso 3.5)
│       └── backend/                     ⏳ Diseños específicos
│           └── pago-001-payment-module.md ⏳ Por crear (Paso 3.5)
├── docs/
│   └── fabrica/
│       ├── guias/
│       │   ├── INDICE-DOCUMENTOS.md     ✅ Índice general
│       │   └── GUIA-NAVEGACION.md       ✅ Mapa completo
│       ├── estado/
│       │   └── ESTADO-FABRICA.md        ✅ Estado actual
│       ├── pasos/
│       │   ├── PASO-2-ESTRUCTURA-BASE.md
│       │   ├── PASO-3-ORQUESTADOR-ANALISTA.md
│       │   ├── PASO-3.5-ARQUITECTOS.md
│       │   └── PASO-4-DEVELOPERS.md
│       ├── reportes/
│       ├── mejoras/
│       └── estrategia/
```

### **bpg-lavetOnline/** (Backend Node.js)

```
bpg-lavetOnline/
├── .github/
│   ├── copilot-instructions.md          ✅ Reglas globales backend
│   ├── agents/
│   │   ├── README.md                    ✅ Descripción de agentes
│   │   ├── arquitecto-backend.agent.md  ✅ Arquitecto Backend
│   │   ├── developer-nodejs.agent.md    ⏳ Por crear (Paso 4)
│   │   └── qa-backend.agent.md          ⏳ Por crear (Paso 5)
│   └── skills/
│       ├── README.md                    ✅ Descripción de skills
│       ├── crear-endpoint-express.skill.md              ⏳ Por crear
│       ├── crear-modelo-mongoose.skill.md               ⏳ Por crear
│       ├── implementar-validaciones-zod.skill.md        ⏳ Por crear
│       ├── crear-tests-jest.skill.md                    ⏳ Por crear
│       └── generar-adr.skill.md                         ⏳ Por crear
├── docs/
│   ├── dominio/
│   │   └── glosario.md                  ✅ Referencia a master
│   ├── contratos-api/
│   │   ├── README.md                    ✅ Implementación OpenAPI
│   │   └── schemas/
│   │       └── pagos.openapi.yaml       ⏳ Por crear (Paso 7)
│   └── arquitectura/
│       └── README.md                    ⏳ Por crear
└── (el resto igual que fpv-lavet)
```

---

## 📊 Desglose por Categoría

### ✅ Completado en Pasos 1-3.5 (15 archivos)

#### **Instrucciones Globales (2)**
- `fpv-lavet/.github/copilot-instructions.md` (6.3 KB)
  - Convenciones TypeScript/Angular
  - Validaciones frontend
  - Estructura componentes
- `bpg-lavetOnline/.github/copilot-instructions.md` (7.0 KB)
  - Convenciones Node.js/Express
  - Validaciones backend
  - Modelos MongoDB

#### **Agentes Creados (5)**
- `fpv-lavet/.github/agents/lavet-orchestrator-master.agent.md` (12.1 KB) ⭐
- `fpv-lavet/.github/agents/analista.agent.md` (14.5 KB) ⭐
- `fpv-lavet/.github/agents/arquitecto-frontend.agent.md` (19.9 KB) ⭐
- `bpg-lavetOnline/.github/agents/arquitecto-backend.agent.md` (23.7 KB) ⭐
- README.md en ambos `agents/` (3.9 + 2.1 KB)

#### **Dominio Compartido (2)**
- `fpv-lavet/docs/dominio/glosario.md` (6.8 KB) - Master
  - 6 conceptos (Atención, Pago, Descuento, etc.)
  - 5 reglas de negocio (R001-R005)
  - 2 flujos principales
- `bpg-lavetOnline/docs/dominio/glosario.md` (1.1 KB) - Referencia

#### **Contratos API (2)**
- `fpv-lavet/docs/contratos-api/README.md` (3.6 KB)
- `bpg-lavetOnline/docs/contratos-api/README.md` (1.3 KB)

#### **Arquitectura (1)**
- `fpv-lavet/docs/arquitectura/README.md` (2.1 KB)

#### **Skills (2)**
- `fpv-lavet/.github/skills/README.md` (3.6 KB)
- `bpg-lavetOnline/.github/skills/README.md` (2.0 KB)

#### **Resúmenes y Guías (5)**
- `fpv-lavet/docs/fabrica/guias/GUIA-NAVEGACION.md` (7.2 KB) - Mapa completo
- `fpv-lavet/docs/fabrica/pasos/PASO-2-ESTRUCTURA-BASE.md` (7.9 KB)
- `fpv-lavet/docs/fabrica/pasos/PASO-3-ORQUESTADOR-ANALISTA.md` (11.1 KB)
- `fpv-lavet/docs/fabrica/pasos/PASO-3.5-ARQUITECTOS.md` (12.5 KB) ⭐ Nuevo

#### **Estado General (1)**
- `fpv-lavet/docs/fabrica/estado/ESTADO-FABRICA.md` (14.8 KB) ⭐ Nuevo

#### **PDF Estratégico (1)**
- `fpv-lavet/docs/fabrica/estrategia/Lavet-Software-Factory-v1.pdf` (109 KB)

**Subtotal Paso 3.5:** 15 archivos completados

---

### ⏳ Próximo: Paso 4 (6 archivos)

#### **Developers (2)**
- `fpv-lavet/.github/agents/developer-angular.agent.md` (por crear)
  - Implementar componentes, servicios, tests
  - Vitest + Lint + Build
  - PR con cambios
- `bpg-lavetOnline/.github/agents/developer-nodejs.agent.md` (por crear)
  - Implementar modelos, rutas, servicios, tests
  - Jest + Lint + Build
  - Validar OpenAPI exacto
  - PR con cambios

#### **Skills (4)**
- Frontend: crear-formulario, consumir-api, tests-vitest, material-design
- Backend: crear-endpoint, crear-modelo, validaciones-zod, tests-jest

**Timeline Paso 4:** 2-3 horas

---

### ⏳ Después: Paso 5-6 (10+ archivos)

#### **QA + Revisor (3)**
- `fpv-lavet/.github/agents/qa-frontend.agent.md`
- `bpg-lavetOnline/.github/agents/qa-backend.agent.md`
- `fpv-lavet/.github/agents/revisor.agent.md` (revisa ambos stacks)

#### **Diseños Específicos (Paso 3.5)**
- `docs/disenos-tecnicos/frontend/pago-001-payment-form.md`
- `docs/disenos-tecnicos/backend/pago-001-payment-module.md`
- Otros diseños según features

#### **Contratos OpenAPI Específicos (Paso 7)**
- `docs/contratos-api/schemas/pagos.openapi.yaml` (Piloto)
- `docs/contratos-api/schemas/atenciones.openapi.yaml`
- `docs/contratos-api/schemas/pacientes.openapi.yaml`

#### **ADRs (Architecture Decision Records)**
- `docs/arquitectura/ADR-001-contract-first.md`
- `docs/arquitectura/ADR-002-openapi-sot.md`
- `docs/arquitectura/ADR-NNN-*.md` (futuras decisiones)

---

## 🎯 Por Fase del Workflow

### **Fase 0: Configuración (Pasos 1-2)**
✅ Verificación estado  
✅ Estructura base  
✅ Instrucciones globales  
✅ Glosario compartido  
✅ Frameworks (OpenAPI, ADRs, Skills)

### **Fase 1: Orquestación (Paso 3)**
✅ Orquestador Master (recibe solicitudes)  
✅ Analista (extrae requisitos)  
⏳ Documentación de análisis

### **Fase 2: Diseño (Paso 3.5)**
✅ Arquitecto Frontend (diseña componentes, servicios, tipos)  
✅ Arquitecto Backend (diseña modelos, rutas, servicios)  
⏳ Documentos de diseño técnico

### **Fase 3: Implementación (Paso 4)**
⏳ Dev Angular (implementa según diseño)  
⏳ Dev Node.js (implementa según diseño)  
⏳ Validación local (lint, build, test)

### **Fase 4: Validación (Paso 5)**
⏳ QA Frontend (valida criterios)  
⏳ QA Backend (valida OpenAPI exacto)  
⏳ Reportes de validación

### **Fase 5: Revisión (Paso 5-6)**
⏳ Revisor (revisa PRs de ambos stacks)  
⏳ Coherencia Frontend ↔ Backend  
⏳ Aprobación o comentarios

### **Fase 6: Retrospectiva (Paso 8)**
⏳ Recopilación de lecciones  
⏳ Mejoras a instrucciones  
⏳ Factory se mejora a sí misma

---

## 📈 Progreso Visual

```
PASO 1 (Verificar estado)      ████████████████████ ✅ 100%
PASO 2 (Estructura base)        ████████████████████ ✅ 100%
PASO 3 (Orquestador+Analista)   ████████████████████ ✅ 100%
PASO 3.5 (Arquitectos)          ████████████████████ ✅ 100%
PASO 4 (Developers)             ░░░░░░░░░░░░░░░░░░░░ ⏳ 0%
PASO 5 (QA+Revisor)             ░░░░░░░░░░░░░░░░░░░░ ⏳ 0%
PASO 6 (Skills)                 ░░░░░░░░░░░░░░░░░░░░ ⏳ 0%
PASO 7 (Contrato OpenAPI)       ░░░░░░░░░░░░░░░░░░░░ ⏳ 0%
PASO 8 (Piloto End-to-End)      ░░░░░░░░░░░░░░░░░░░░ ⏳ 0%
PASO 9 (CI/CD)                  ░░░░░░░░░░░░░░░░░░░░ ⏳ 0%
PASO 10 (Retrospectiva)         ░░░░░░░░░░░░░░░░░░░░ ⏳ 0%
                               ────────────────────────
                           Avance total: 36% ✅
```

---

## 🔍 Cómo Encontrar Lo Que Necesitas

| Necesito... | Ir a... |
|-----------|---------|
| Entender qué es todo esto | `ESTADO-FABRICA.md` |
| Navegar la documentación | `GUIA-NAVEGACION.md` |
| Reglas de mi stack | `.github/copilot-instructions.md` |
| Qué es un concepto (Pago, Descuento, etc.) | `docs/dominio/glosario.md` |
| Especificación técnica de API | `docs/contratos-api/` |
| Decisiones arquitectónicas | `docs/arquitectura/` |
| Qué hace cada agente | `.github/agents/README.md` |
| Instrucciones de un agente específico | `.github/agents/<agente>.agent.md` |
| Resumen de qué se hizo en cada paso | `PASO-X.md` |
| Visión estratégica general | `Lavet-Software-Factory-v1.pdf` |

---

## 💾 Almacenamiento

| Tipo | Ubicación | Capacidad | Uso |
|------|-----------|-----------|-----|
| Instrucciones | `.github/` | ~ 15 KB | Reglas + agentes + skills |
| Documentación de Dominio | `docs/dominio/` | ~ 10 KB | Glosario + conceptos |
| Contratos API | `docs/contratos-api/` | ~ 50 KB (futuro) | OpenAPI specs |
| Decisiones | `docs/arquitectura/` | ~ 100 KB (futuro) | ADRs |
| Diseños Técnicos | `docs/disenos-tecnicos/` | ~ 50 KB (futuro) | Diseños frontend + backend |
| Resúmenes | `PASO-X.md` + `ESTADO-*.md` | ~ 50 KB | Narrativa de progreso |

**Total Actual:** ~110 KB  
**Total Estimado (Paso 10):** ~300 KB

---

## 🚀 Próximos 3 Pasos (2-3 horas)

### Paso 4: Crear Developers
```bash
Crear: developer-angular.agent.md + developer-nodejs.agent.md
Tamaño: ~20 KB cada uno
Tiempo: 1-1.5 horas
```

### Paso 5: Crear QA + Revisor
```bash
Crear: qa-frontend.agent.md + qa-backend.agent.md + revisor.agent.md
Tamaño: ~15 KB cada uno
Tiempo: 1-1.5 horas
```

### Paso 6: Crear Skills
```bash
Crear: 10 skill files (~2 KB cada uno)
Tiempo: ~1 hora
```

**Total Timeline Pasos 4-6:** 2-3 horas

---

## 📞 Dudas o Cambios

- **¿Qué es un Agente?** → Lee el `.agent.md` correspondiente
- **¿Qué es una Skill?** → Lee `skills/README.md`
- **¿Cuál es el flujo?** → Lee `GUIA-NAVEGACION.md` → Sección "Por Rol"
- **¿Qué se hizo?** → Lee `ESTADO-FABRICA.md`
- **¿Cambiar algo?** → Comenta en el archivo correspondiente

---

**Lisandro, todo listo para Paso 4?** 🚀

Próximo comando: *Crear Developers (Dev Angular + Dev Node.js)*
