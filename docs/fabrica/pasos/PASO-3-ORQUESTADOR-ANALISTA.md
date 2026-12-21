# 🚀 PASO 3: Orquestador Master + Analista Creados

**Fecha:** 2026-12-15  
**Estado:** ✅ Completado  
**Archivos Creados:** 2 agentes  

---

## ✅ Lo que se creó

### 1️⃣ **Orquestador Master** 🎭
**Archivo:** `.github/agents/lavet-orchestrator-master.agent.md`

**Responsabilidades:**
- Recibe solicitudes (Issue, conversación, .prompt.md, rama git)
- Clasifica por tipo, ámbito, complejidad
- Extrae contexto y requisitos
- Diseña plan de trabajo (6 fases)
- Delega a agentes especializados
- Monitorea progreso
- Valida criterios en cada fase
- Reporta resultado final

**Entrada:** Solicitud del usuario (cualquier canal)  
**Salida:** Plan desglosado + delegación a Analista

**Ejemplo de Orquestación:**
```
Issue: "Crear módulo de pagos"
  ↓
Orquestador:
  1. Clasifica: Feature, Ambos, Alta complejidad
  2. Plan: 6 fases (Análisis → Diseño → Impl → Validación → Review → Retrospectiva)
  3. Delega a Analista
  ↓
Analista valida requisitos
  ↓
Arquitectos diseñan (frontend + backend paralelo)
  ↓
Devs implementan (frontend + backend paralelo)
  ↓
QAs validan (frontend + backend paralelo)
  ↓
Revisor aprueba ambos stacks
  ↓
Merge + Retrospectiva
```

---

### 2️⃣ **Analista** 📋
**Archivo:** `.github/agents/analista.agent.md`

**Responsabilidades:**
- Recibe delegación del Orquestador
- Lee y comprende solicitud
- Clasifica tipo, ámbito, área, complejidad
- Extrae requisitos funcionales (RF-NNN)
- Especifica criterios de aceptación (CA-NNN)
- Valida contra glosario de dominio
- Identifica dependencias internas y externas
- Crea ADR si hay decisión técnica
- Documenta riesgos y mitigaciones
- Genera archivo de análisis completo

**Entrada:** Delegación del Orquestador (con contexto)  
**Salida:** Documento de análisis en `docs/analisis-tareas/<id>-<titulo>.md`

**Validaciones:**
```
✅ Requisitos clasificados
✅ Criterios de aceptación especificados
✅ Dominio validado (contra glosario)
✅ Dependencias mapeadas
✅ Riesgos documentados
✅ ADR creado (si aplica)
✅ Archivo de análisis generado
```

---

## 🔄 Flujo Completo (Paso 3)

```
Usuario → GitHub Issue / Conversación / .prompt.md / Rama Git
   ↓
   🎭 ORQUESTADOR MASTER
   • Recibe solicitud
   • Clasifica: tipo, ámbito, complejidad
   • Extrae contexto
   • Crea plan desglosado (6 fases)
   • Delega a Analista
   ↓
   📋 ANALISTA
   • Lee y comprende
   • Clasifica requisitos (RF-NNN)
   • Especifica criterios (CA-NNN)
   • Valida contra dominio (glosario)
   • Identifica dependencias
   • Crea ADR (si aplica)
   • Documenta riesgos
   • Genera análisis completo
   ↓
   📄 ENTREGA: docs/analisis-tareas/<id>-<titulo>.md
   ↓
   🏗️ PRÓXIMA FASE: Arquitecto Frontend/Backend (diseño)
```

---

## 📊 Componentes del Orquestador

### Plan de 6 Fases

1. **Fase 1: Análisis** (Analista)
   - Duración: 2-4 horas
   - Salida: Requisitos validados
   
2. **Fase 2: Diseño** (Arquitecto Frontend + Backend)
   - Duración: 4-8 horas
   - Salida: Componentes, modelos, OpenAPI spec
   
3. **Fase 3: Implementación** (Dev Angular + Dev Node.js)
   - Duración: 8-16 horas
   - Salida: Código + tests
   
4. **Fase 4: Validación** (QA Frontend + QA Backend)
   - Duración: 4-8 horas
   - Salida: Reporte de validación
   
5. **Fase 5: Revisión** (Revisor)
   - Duración: 2-4 horas
   - Salida: PRs aprobadas y merged
   
6. **Fase 6: Retrospectiva** (Equipo)
   - Duración: 1-2 horas
   - Salida: Learnings capturados

**Timeline Total:** 3-5 días (según complejidad)

---

## 📊 Componentes del Analista

### Clasificación (8 dimensiones)

```
Tipo de Solicitud:        Feature / Fix / Docs / Refactor / Testing / Performance
Ámbito:                   Frontend / Backend / Ambos
Área Funcional:           Usuarios / Atenciones / Pacientes / Pagos / Auth / Reportes / Admin / Infra
Complejidad:              Baja (1-2d) / Media (3-5d) / Alta (1+ semana)
Urgencia:                 Normal / Media / Alta
Impacto:                  Bajo / Medio / Alto
Dependencias:             Ninguna / Otros módulos / Backend / Frontend
Bloqueos:                 Sí / No
```

### Extracción de Requisitos

```
RF-NNN: Nombre del requisito
├── Descripción
├── Actor: Cliente / Veterinario / Admin
├── Precondición
├── Flujo Principal (pasos)
├── Flujo Alternativo
├── Postcondición
└── Regla de Negocio (si aplica)
```

### Criterios de Aceptación (BDD)

```
CA-NNN: Criterio
├── Dado que [contexto]
├── Cuando [acción]
└── Entonces [resultado]
```

### Validación de Dominio

Verifica contra `docs/dominio/glosario.md`:
```
✅ Conceptos: Atención / Pago / Descuento / Paciente / Usuario
✅ Reglas: R001-R005 (Valor, Descuentos, Límites, Cancelación, Reembolso)
✅ Flujos: Crear Atención+Pago / Aplicar Descuento
```

### Identificación de Dependencias

```
Internas:  Componentes / Servicios que deben existir
Externas:  Librerías / APIs externas
De otros:  RF que deben completarse primero
Bloqueos:  Qué impide empezar
```

---

## 🎓 Ejemplos de Orquestación

### Ejemplo 1: Feature Simple (Frontend)

```
Solicitud: "Agregar botón logout"

Orquestador:
├─ Clasifica: Feature, Frontend, Baja
├─ Plan: 4-6 horas (Analista → Arquitecto → Dev → QA → Revisor)
└─ Delega a Analista

Analista:
├─ RF-001: Botón logout en navbar
├─ CA-001: Al hacer click, sesión cierra
├─ CA-002: Redirect a /login
├─ CA-003: LocalStorage limpio
├─ Dominio: ✅ Usuario (rol cliente/veterinario/admin)
├─ Dependencias: auth.service.ts (ya existe)
├─ Riesgos: Ninguno
└─ Documento: docs/analisis-tareas/001-logout-button.md

Archivo: .github/agents/lavet-orchestrator-master.agent.md → Ejemplo 1
```

### Ejemplo 2: Feature Compleja (Ambos)

```
Solicitud: "Crear módulo de pagos con descuentos"

Orquestador:
├─ Clasifica: Feature, Ambos, Alta
├─ Plan: 2-4 días (6 fases paralelo frontend+backend)
└─ Delega a Analista

Analista:
├─ RF-001: Form pago (frontend)
├─ RF-002: Endpoint POST /api/v1/payments (backend)
├─ RF-003: Validar descuentos (backend)
├─ CA-001: Form muestra monto correcto
├─ CA-002: Descuento se aplica según R002, R003
├─ CA-003: Pago se registra en BD
├─ CA-004: Recibo se envía por email
├─ Dominio: ✅ Pago, Descuento, Atención (glosario)
├─ Dependencias: Atención debe existir, Tipo Atención debe existir
├─ ADR: Usar OpenAPI para contrato (fronted ↔ backend)
├─ Riesgos: Integración front-back (mitigar con OpenAPI spec)
└─ Documento: docs/analisis-tareas/123-payment-module.md

Archivo: .github/agents/lavet-orchestrator-master.agent.md → Ejemplo 2
```

### Ejemplo 3: Bug Fix (Backend)

```
Solicitud: "Descuento no se aplica al pago"

Orquestador:
├─ Clasifica: Fix, Backend, Media
├─ Plan: 4-8 horas (Analista → Dev → QA → Revisor)
└─ Delega a Analista

Analista:
├─ Análisis: ¿Dónde se pierde descuento? (frontend/backend/BD)
├─ CA-001: Frontend envía descuento en payload ✓
├─ CA-002: Backend log muestra descuento recibido ✓
├─ CA-003: Backend calcula correcto ✓
├─ CA-004: BD lo guarda ✓
├─ Dominio: ✅ Regla R002 (Descuentos acumulables)
├─ Dependencias: Código backend existente
├─ Riesgos: Regresión (crear test específico)
└─ Documento: docs/analisis-tareas/456-discount-bug.md

Archivo: .github/agents/lavet-orchestrator-master.agent.md → Ejemplo 3
```

---

## 🔧 Uso Práctico

### Para Lisandro (Usuario)

```
1. Crear Issue o conversación con solicitud
   "Necesito agregar forma de pago en fpv-lavet"

2. Orquestador automáticamente:
   • Lee y clasifica
   • Crea plan (6 fases)
   • Delega a Analista

3. Esperar documento de análisis en:
   docs/analisis-tareas/<id>-<titulo>.md

4. Revisar análisis:
   • ¿Requisitos claros?
   • ¿Criterios de aceptación buenos?
   • ¿Dominio validado?

5. Siguiente paso: Arquitectos comienzan diseño
```

### Para Orquestador (Agente)

```
1. Recibir Issue / conversación
2. Leer y extraer contexto
3. Clasificar usando tabla (8 dimensiones)
4. Crear plan de 6 fases
5. Generar delegación para Analista:
   ---
   De: Orquestador Master
   Para: Analista
   Contexto: [resumen]
   Tarea: Analizar requisitos
   Criterios de éxito: Requisitos validados ✓
   Archivo de salida: docs/analisis-tareas/<id>-<titulo>.md
   Próximo agente: Arquitecto
   ---
6. Monitorear progreso
7. Validar criterios en cada fase
```

### Para Analista (Agente)

```
1. Recibir delegación del Orquestador
2. Leer contexto completo
3. Consultar glosario (docs/dominio/glosario.md)
4. Clasificar (8 dimensiones)
5. Extraer RF-NNN, CA-NNN
6. Validar contra dominio
7. Identificar dependencias y riesgos
8. Crear ADR (si aplica)
9. Generar archivo análisis
10. Pasar a siguiente agente (Arquitecto)
```

---

## 📈 Estado de Implementación

| Paso | Componente | Estado | Archivo |
|------|-----------|--------|---------|
| ✅ 1 | Verificar estado actual | Completo | — |
| ✅ 2 | Crear estructura base | Completo | — |
| ✅ 3 | **Orquestador Master** | **✅ Completo** | `.github/agents/lavet-orchestrator-master.agent.md` |
| ✅ 3 | **Analista** | **✅ Completo** | `.github/agents/analista.agent.md` |
| ⏳ 3.5 | Arquitecto Frontend | Próximo | |
| ⏳ 3.5 | Arquitecto Backend | Próximo | |
| ⏳ 4 | Crear Skills iniciales | Después | |
| ⏳ 5 | Crear Contrato OpenAPI Pagos | Después | |
| ⏳ 6 | Ejecutar piloto módulo pagos | Futuro | |

---

## 🚀 Próximos Pasos (Paso 3.5)

### Crear Arquitecto Frontend
**Archivo:** `.github/agents/arquitecto-frontend.agent.md`

Responsabilidades:
- Recibe requisitos validados del Analista
- Diseña estructura de componentes
- Define contrato OpenAPI (si es API)
- Propone patrones y convenciones
- Valida contra `docs/arquitectura/`

### Crear Arquitecto Backend
**Archivo:** `.github/agents/arquitecto-backend.agent.md`

Responsabilidades:
- Recibe requisitos validados del Analista
- Diseña modelos Mongoose
- Planifica rutas y controllers
- Implementa OpenAPI spec exacto
- Propone índices de BD

---

## 📚 Referencias

### Documentos Críticos
- 🎭 Orquestador: `.github/agents/lavet-orchestrator-master.agent.md`
- 📋 Analista: `.github/agents/analista.agent.md`
- 📖 Glosario: `docs/dominio/glosario.md`
- 🏗️ Convenciones: `.github/copilot-instructions.md`

### Ubicación de Análisis
- **Entrada:** Issue / Conversación / .prompt.md
- **Salida:** `docs/analisis-tareas/<id>-<titulo>.md`
- **Próximo:** Arquitecto Frontend / Backend

---

## 🎯 Resumen Ejecutivo

**Paso 3 Completado:** ✅

Creamos 2 agentes clave:
1. **Orquestador Master** → Entry point, coordinador de flujo (6 fases)
2. **Analista** → Extrae requisitos, valida dominio

Ahora la fábrica puede:
✅ Recibir solicitudes de cualquier canal
✅ Clasificar automáticamente por tipo/ámbito/complejidad
✅ Planificar trabajo en 6 fases
✅ Validar requisitos contra dominio
✅ Generar documentación de análisis
✅ Delegar claramente a especialistas

**¿Lisandro, continuamos con Paso 3.5 (Arquitectos)?** 🚀
