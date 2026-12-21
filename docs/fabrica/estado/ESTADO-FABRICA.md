# 🏭 Estado Actual de la Fábrica de Software LavetOnline

**Última Actualización:** 2026-12-21 (Paso 3.7 Completado - Integración fpi + Factory Lite)

---

## 🎯 Resumen Ejecutivo

La **Fábrica de Software LavetOnline** coordina 3 repositorios (fpi gateway, fpv frontend clínico y bpg backend) con agentes especializados, contratos OpenAPI y procedimiento token-eficiente.

**Estado:** 🟢 En desarrollo activo (5 de 10 pasos completados - Paso 3.7 completado)

---

## 🔄 Flujo de Trabajo Actual (Implementado)

```
┌─────────────────────────────────────────────────────────────────┐
│                    ENTRADA DE SOLICITUD                         │
│  • GitHub Issue                                                 │
│  • Conversación directa con Copilot                             │
│  • Archivo .prompt.md en rama                                   │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
        ┌──────────────────────────────────────┐
        │  🎭 ORQUESTADOR MASTER (Paso 3) ✅   │
        │  ├─ Clasifica solicitud              │
        │  ├─ Diseña plan de 6 fases          │
        │  └─ Delega especialistas             │
        └──────────────────┬───────────────────┘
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
        │  • Patrones Angular        • Servicios
        │  • OpenAPI (cliente)       • Validaciones Zod
        │  • Manejo de errores       • OpenAPI (servidor)
        │  • Documento de diseño     • Reglas de negocio
        │                            • Índices de BD
        │  Salida:                   Salida:
        │  docs/disenos-tecnicos/    docs/disenos-tecnicos/
        │  frontend/                 backend/
        └───────────────────────────────────────────┘
                           ↓
        ┌───────────────────────────────────────────┐
        │  FASE 3: IMPLEMENTACIÓN (Paralelo)        │
        │                                           │
        │  💻 DEV ANGULAR           💻 DEV NODE.JS │
        │  ⏳ Por crear              ⏳ Por crear   │
        │  • Componentes            • Controllers  │
        │  • Servicios + Tests      • Servicios    │
        │  • Validaciones           • Tests        │
        │                           • OpenAPI exacto
        └────────┬───────────────────────────────┬─┘
                 │                               │
                 ↓                               ↓
        ┌──────────────────┐          ┌──────────────────┐
        │ Validación Local │          │ Validación Local │
        │ ✓ npm run lint   │          │ ✓ npm run lint   │
        │ ✓ npm run build  │          │ ✓ npm run build  │
        │ ✓ npm run test   │          │ ✓ npm run test   │
        └────────┬─────────┘          └─────────┬────────┘
                 ↓                               ↓
        ┌───────────────────────────────────────────┐
        │  FASE 4: VALIDACIÓN (Paralelo)            │
        │  🧪 QA Frontend ⏳  🧪 QA Backend ⏳     │
        │  • Criterios CA-NNN                       │
        │  • Integración                            │
        │  • Casos edge                             │
        └───────────────────┬───────────────────────┘
                            ↓
              ┌──────────────────────────┐
              │  FASE 5: REVISIÓN        │
              │  🔍 REVISOR ⏳           │
              │  • Coherencia F ↔ B     │
              │  • Calidad de código    │
              │  • Security review      │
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

## ✅ Implementado (Pasos 1-3.5)

### Paso 1: Verificar Estado Actual ✅
- Analizado: fpi-lavet (Gateway Angular, login/sesión/redirección)
- Analizado: fpv-lavet (Angular 21, 112 componentes, Vitest)
- Analizado: bpg-lavetOnline (Node.js 20, Express 5, MongoDB)
- Generado: Informe diagnóstico de los 3 proyectos

### Paso 2: Crear Estructura Base ✅
**12 archivos documentación (20 KB)**

**fpv-lavet:**
- `.github/copilot-instructions.md` - Reglas globales
- `.github/agents/README.md` - Descripción de agentes
- `.github/skills/README.md` - Descripción de skills
- `docs/dominio/glosario.md` - Master: 6 conceptos + 5 reglas
- `docs/contratos-api/README.md` - Framework OpenAPI
- `docs/arquitectura/README.md` - Framework ADRs

**bpg-lavetOnline:**
- `.github/copilot-instructions.md` - Reglas backend
- `.github/agents/README.md` - Agentes backend
- `.github/skills/README.md` - Skills backend
- `docs/dominio/glosario.md` - Referencia a master
- `docs/contratos-api/README.md` - Implementación OpenAPI

**Ambos:**
- `docs/fabrica/guias/GUIA-NAVEGACION.md` - Mapa de documentación
- `docs/fabrica/pasos/PASO-2-ESTRUCTURA-BASE.md` - Resumen de creación

### Paso 3: Orquestador Master ✅
**Archivo:** `.github/agents/lavet-orchestrator-master.agent.md` (12.1 KB)

- Recibe solicitudes de 4 canales
- Clasifica por 8 dimensiones
- Diseña plan de 6 fases
- Delega a Analista, Arquitectos, Devs, QA, Revisor
- Monitorea progreso
- Genera reportes

**Ejemplo incluido:** Crear módulo de pagos

### Paso 3: Analista ✅
**Archivo:** `.github/agents/analista.agent.md` (14.5 KB)

- Recibe solicitud del Orquestador
- Extrae requisitos funcionales (RF-001, RF-002, etc.)
- Especifica criterios de aceptación en BDD (CA-001, etc.)
- Valida contra glosario de dominio
- Identifica dependencias
- Genera ADRs de decisiones
- Mapea riesgos

**Ejemplo incluido:** Feature pagos y Bug fix

### Paso 3.5: Arquitecto Frontend ✅
**Archivo:** `.github/agents/arquitecto-frontend.agent.md` (19.9 KB)

- Recibe análisis del Analista
- Diseña componentes jerárquicos
- Especifica servicios HTTP (métodos, entrada, salida)
- Define tipos TypeScript (sin `any`)
- Propone patrones (Reactive Forms, OnPush, RxJS)
- Crea/valida OpenAPI spec (cliente)
- Mapea manejo de errores
- Genera documento de diseño técnico

**Ejemplo incluido:** Módulo de pagos (formulario + servicios)

### Paso 3.5: Arquitecto Backend ✅
**Archivo:** `.github/agents/arquitecto-backend.agent.md` (23.7 KB)

- Recibe análisis del Analista
- Diseña modelos Mongoose (esquemas + índices)
- Especifica rutas Express y controladores
- Diseña servicios (lógica + reglas de negocio)
- Especifica validaciones Zod
- Crea/valida OpenAPI spec EXACTO (servidor)
- Mapea reglas de negocio R001-R005
- Genera documento de diseño técnico

**Ejemplo incluido:** Módulo de pagos (modelos + rutas + servicios)

### Paso 3.6: Validación de Configuración ✅
**Fecha:** 2026-12-16 (NUEVO)

**Acciones completadas:**
1. ✅ Crear ESLint v9 flat config para backend (`eslint.config.mjs`)
   - Migrar desde `.eslintrc.cjs` (antiguo CommonJS format)
   - Configurar globals Node.js (__dirname, Buffer, etc)
   - Equilibrio pragmático entre strict y usable
   
2. ✅ Validar linting ambos proyectos
   - Frontend: 0 errors ✅
   - Backend: 39 warnings, 0 errors ✅ (tolerancia con código legado)

3. ✅ Validar builds ambos proyectos
   - Frontend: 1.15 MB bundle ✅
   - Backend: dist/ compilado ✅

4. ✅ Documentación
   - Crear `ANALISIS-PROYECTO-2026-12-16.md`
   - Crear `CAMBIOS-REALIZADOS-2026-12-16.md`
   - Marcar `.eslintrc.cjs` como DEPRECATED

**Estado:** ✅ Ambos proyectos listos para Paso 4

### Paso 3.7: Integración fpi-lavet + Factory Lite ✅
**Fecha:** 2026-12-21 (NUEVO)

**Acciones completadas:**
1. ✅ Incorporar `fpi-lavet` como puerta de entrada oficial del ecosistema
2. ✅ Definir ruteo de responsabilidades por repositorio (fpi/fpv/bpg)
3. ✅ Crear protocolo token-eficiente:
   - Archivo: `.github/factory-lite/PROTOCOLO-TOKEN-MINIMO.md`
   - Salida compacta obligatoria
   - Delegación mínima por tarea
4. ✅ Actualizar orquestador e instrucciones globales para modo compacto

**Estado:** ✅ Fábrica lista para tareas multi-repo con menor consumo de tokens

---

## ⏳ Próximos Pasos (5-10)

### Paso 4: Crear Desarrolladores ⏳
**Timeline:** 2-3 horas

**Dev Angular** (`.github/agents/developer-angular.agent.md`)
- Recibe diseño del Arquitecto Frontend
- Implementa componentes, servicios, tipos
- Escribe tests con Vitest
- Valida: lint ✓, build ✓, test ✓
- Abre PR

**Dev Node.js** (`.github/agents/developer-nodejs.agent.md`)
- Recibe diseño del Arquitecto Backend
- Implementa modelos, rutas, servicios
- Implementa validaciones Zod exactas
- Escribe tests con Jest
- Valida: lint ✓, build ✓, test ✓, OpenAPI exacto ✓
- Abre PR

### Paso 5: Crear QA + Revisor ⏳
**Timeline:** 2-3 horas

**QA Frontend** (`.github/agents/qa-frontend.agent.md`)
- Recibe código de Dev Angular
- Valida criterios CA-NNN
- Prueba componentes
- Verifica manejo de errores
- Genera reporte

**QA Backend** (`.github/agents/qa-backend.agent.md`)
- Recibe código de Dev Node.js
- Valida OpenAPI spec exacto
- Prueba endpoints
- Verifica reglas de negocio
- Genera reporte

**Revisor** (`.github/agents/revisor.agent.md`)
- Revisa PRs de ambos stacks
- Valida coherencia F ↔ B
- Aprueba o comenta
- Autoriza merge

### Paso 6: Crear 10 Skills (Procedimientos Reutilizables) ⏳
**Timeline:** 2-3 horas

**Frontend Skills:**
- crear-formulario-angular
- consumir-api-con-tipos
- crear-tests-vitest
- aplicar-material-design
- generar-adr

**Backend Skills:**
- crear-endpoint-express
- crear-modelo-mongoose
- implementar-validaciones-zod
- crear-tests-jest
- generar-adr

### Paso 7: Crear Contrato OpenAPI Pagos ⏳
**Timeline:** 1 hora

**Archivo:** `docs/contratos-api/pagos.openapi.yaml`

Especificación exacta que:
- Frontend lee para mockear
- Backend implementa fielmente
- CI/CD valida ambos

### Paso 8: Ejecutar Piloto End-to-End ⏳
**Timeline:** 4-6 horas

**Objetivo:** Crear módulo de pagos completo usando toda la fábrica

```
Solicitud → Orquestador → Analista → Arquitectos → 
Devs (paralelo) → QA (paralelo) → Revisor → Merge
```

**Validar:**
- Tiempo total: ~2 días
- Calidad: Cero defectos post-merge
- Coordinación: Sin conflictos F ↔ B
- Documentación: Completa y precisa

### Paso 9: Implementar CI/CD Automatizado ⏳
**Timeline:** 2-3 horas

**GitHub Actions:**
- Validar lint + build + test (cada PR)
- Validar OpenAPI spec (cliente vs servidor)
- Validar criterios de aceptación (automatizado)
- Generar reportes de progreso

### Paso 10: Retrospectiva y Mejoras de la Fábrica ⏳
**Timeline:** 1-2 horas

**Capturar:**
- ¿Qué funcionó bien?
- ¿Qué mejorar?
- Cambios a instrucciones, agentes, skills
- Lecciones → Memoria de la fábrica

---

## 📊 Estadísticas Actuales

| Métrica | Valor |
|---------|-------|
| **Archivos creados** | 24 |
| **Líneas de documentación** | ~3,500 |
| **Agentes implementados** | 4 (Orquestador, Analista, 2 Arquitectos) |
| **Agentes pendientes** | 6 (2 Devs, 2 QA, 1 Revisor, +1 Skills) |
| **Skills documentados** | 10 (pendientes implementar) |
| **Ejemplos completos** | 4 (pagos, usuarios, login, cancelación) |
| **Pasos completados** | 5/10 (50%) |
| **Tiempo invertido estimado** | ~20 horas |
| **Gateway fpi** | ✅ Integrado (Paso 3.7) |
| **Frontend Lint/Build** | ✅ OK |
| **Backend Lint/Build** | ✅ OK (con Paso 3.6) |
| **ESLint Config** | ✅ Modern (v9 flat) |

---

## 🎓 Conceptos Clave Implementados

### 1. Harness Engineering ✅
- **Instructions:** Reglas globales en `.github/copilot-instructions.md`
- **Agents:** Especialistas por rol (Orquestador, Analista, Arquitectos, etc.)
- **Skills:** Procedimientos reutilizables (forms, APIs, tests, etc.)
- **MCPs:** Integración con GitHub, herramientas
- **Memory:** Captura de decisiones → mejora continua
- **Evaluations:** Quality gates en cada fase

### 2. Contract-First Development ✅
- OpenAPI como **single source of truth**
- Frontend lee spec → mockea respuestas
- Backend implementa exactamente spec
- CI/CD valida correspondencia

### 3. Multi-Stack Coordination ✅
- Glosario compartido (concepto = código)
- Arquitectos diseñan en paralelo (coordinados por OpenAPI)
- Devs implementan en paralelo (coordinados por OpenAPI)
- QA valida ambos stacks juntos

### 4. BDD Criteria of Acceptance ✅
```
CA-NNN: [Criterio en español]
Dado que [contexto]
Cuando [acción]
Entonces [resultado esperado]
```

### 5. 6-Phase Workflow ✅
1. Análisis (2-4h)
2. Diseño (4-8h)
3. Implementación (8-16h, paralelo)
4. Validación (4-8h, paralelo)
5. Revisión (2-4h)
6. Retrospectiva (1-2h)

**Total:** 3-5 días según complejidad

---

## 🚀 Cómo Continuar

### Si eres Lisandro (PM):
1. Lee: `docs/fabrica/pasos/PASO-3.5-ARQUITECTOS.md` (resumen de lo completado)
2. Decide: ¿Continuamos con Paso 4 (Developers)?
3. Si sí: Danos el comando y creamos Dev Angular + Dev Node.js

### Si eres Dev Angular:
1. Espera instrucciones del Orquestador
2. Lee: `docs/disenos-tecnicos/frontend/` (tu diseño)
3. Implementa según checklist en `developer-angular.agent.md`

### Si eres Dev Node.js:
1. Espera instrucciones del Orquestador
2. Lee: `docs/disenos-tecnicos/backend/` (tu diseño)
3. Implementa según checklist en `developer-nodejs.agent.md`

### Si eres Revisor:
1. Lee: `docs/fabrica/guias/GUIA-NAVEGACION.md` → Sección "Si eres Revisor"
2. Valida PRs contra OpenAPI spec
3. Verifica coherencia F ↔ B

---

## 📚 Referencias Rápidas

| Rol | Documento |
|-----|-----------|
| **Orquestador** | `.github/agents/lavet-orchestrator-master.agent.md` |
| **Analista** | `.github/agents/analista.agent.md` |
| **Arquitecto Frontend** | `.github/agents/arquitecto-frontend.agent.md` |
| **Arquitecto Backend** | `.github/agents/arquitecto-backend.agent.md` |
| **Dev Angular** | ⏳ Por crear |
| **Dev Node.js** | ⏳ Por crear |
| **QA Frontend** | ⏳ Por crear |
| **QA Backend** | ⏳ Por crear |
| **Revisor** | ⏳ Por crear |

| Documento | Propósito |
|-----------|-----------|
| `docs/fabrica/guias/GUIA-NAVEGACION.md` | Mapa de navegación completo |
| `docs/fabrica/pasos/` | Resumen de cada paso |
| `.github/copilot-instructions.md` | Reglas globales |
| `docs/dominio/glosario.md` | Conceptos de dominio |
| `docs/contratos-api/` | Contratos OpenAPI |
| `docs/arquitectura/` | ADRs y decisiones |

---

## 🎯 Visión a Largo Plazo

**Objetivo:** Convertir el desarrollo manual en un proceso de **fabricación automatizada**

**Pasos:**
1. ✅ Crear estructura base + agentes coordinadores
2. ✅ Implementar especialistas (Arquitectos)
3. ⏳ Implementar ejecutores (Devs)
4. ⏳ Implementar validadores (QA)
5. ⏳ Implementar revisores (Revisor)
6. ⏳ Crear 10 skills reutilizables
7. ⏳ Ejecutar piloto completo
8. ⏳ Automatizar con CI/CD
9. ⏳ **La fábrica se mejora a sí misma** (retrospectivas)

**Resultado final:**
- Solicitud de feature → 2-5 días → Feature completa, validada, documentada
- Cero defectos post-merge
- Documentación siempre actualizada
- Equipo escalable (nuevos devs aprenden rápido)
- Calidad consistente

---

**Lisandro, ¿continuamos con Paso 4?** 🚀

Próximos 2-3 pasos estarían listos en 2-3 horas de trabajo.
