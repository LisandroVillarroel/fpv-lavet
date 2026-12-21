# 🤖 Agentes - Fábrica de Software LavetOnline

**Versión:** 1.0  
**Ámbito:** fpv-lavet (Frontend Angular)

---

## 🎯 Propósito

Los agentes son especialistas de IA coordinados por un Orquestador. Cada agente tiene un rol específico en el flujo de desarrollo.

---

## 👥 Agentes en fpv-lavet

### 1. 🎭 Orquestador Master ([`lavet-orchestrator-master.agent.md`](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\agents\lavet-orchestrator-master.agent.md)) ✅
**Rol:** Coordinador principal  
**Responsabilidades:**
- Recibe solicitudes de tareas
- Clasifica por tipo, ámbito, complejidad
- Crea plan desglosado (6 fases)
- Delega a agentes especializados
- Monitorea progreso y valida criterios
- Reporta resultado final

**Entrada:** Solicitud de usuario (GitHub Issue, conversación, .prompt.md, rama git)  
**Salida:** Plan de 6 fases + delegación a Analista

**Fases del Plan:**
1. Análisis (Analista)
2. Diseño (Arquitectos)
3. Implementación (Devs)
4. Validación (QAs)
5. Revisión (Revisor)
6. Retrospectiva (Equipo)

---

### 2. 📋 Analista ([`analista.agent.md`](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\agents\analista.agent.md)) ✅
**Rol:** Extrae requisitos y valida dominio  
**Responsabilidades:**
- Recibe delegación del Orquestador
- Clasifica solicitud (tipo, ámbito, complejidad)
- Extrae requisitos funcionales (RF-NNN)
- Especifica criterios de aceptación (CA-NNN)
- Valida contra reglas de negocio (glosario)
- Identifica dependencias e internas/externas
- Crea ADR si hay decisión técnica
- Documenta riesgos y mitigaciones

**Entrada:** Delegación del Orquestador + contexto  
**Salida:** Documento de análisis en `docs/analisis-tareas/<id>-<titulo>.md`

**Validaciones:**
- ✅ Requisitos clasificados
- ✅ Criterios especificados (BDD)
- ✅ Dominio validado (glosario)
- ✅ Dependencias mapeadas
- ✅ Riesgos documentados

---

### 3. 🏗️ Arquitecto Frontend ([`arquitecto-frontend.agent.md`](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\agents\arquitecto-frontend.agent.md)) ✅
**Rol:** Diseñador técnico frontend (Angular)  
**Responsabilidades:**
- Recibe análisis del Analista
- Diseña estructura jerárquica de componentes
- Especifica servicios HTTP (métodos, entrada, salida)
- Define tipos TypeScript (sin `any`)
- Propone patrones (Reactive Forms, OnPush, RxJS, Error Handling)
- Crea/valida contrato OpenAPI (si es API)
- Mapea casos de error
- Genera documento de diseño técnico

**Entrada:** Documento de análisis (RF-NNN, CA-NNN, dominio validado)  
**Salida:** Documento de diseño en `docs/disenos-tecnicos/frontend/<id>-<titulo>.md`

**Validaciones:**
- ✅ Componentes jerarquizados
- ✅ Servicios HTTP especificados
- ✅ Tipos TypeScript documentados
- ✅ OpenAPI spec validado (si aplica)
- ✅ Patrones identificados

---

### 4. 💻 Desarrollador Angular ([`developer-angular.agent.md`](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\agents\developer-angular.agent.md)) ✅
**Rol:** Implementa features en componentes Angular  
**Responsabilidades:**
- Recibe diseño del Arquitecto Frontend
- Implementa componentes según especificación jerárquica (Page → Feature → Shared)
- Implementa servicios HTTP con tipos TypeScript (sin `any`)
- Aplica patrones (Reactive Forms, OnPush, RxJS, async pipe)
- Escribe tests unitarios con Vitest + Testing Library
- Valida: lint, build, test (cobertura ≥80%)
- Abre PR con cambios documentados

**Entrada:** Documento de diseño técnico en `docs/disenos-tecnicos/frontend/`  
**Salida:** Código implementado en rama feature + PR

**8 Fases:**
1. Preparar rama
2. Crear estructura de carpetas
3. Crear modelos TypeScript
4. Crear servicios HTTP
5. Crear componentes
6. Crear tests
7. Validar localmente
8. Crear PR

**Validaciones:**
- ✅ npm run lint (sin errores)
- ✅ npm run build (sin errores)
- ✅ npm run test (cobertura ≥80%)
- ✅ Tipos TypeScript validados
- ✅ Reactive Forms y OnPush
- ✅ PR con descripción completa

### 5. 🧪 QA Frontend ([`qa-frontend.agent.md`](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\agents\qa-frontend.agent.md)) - ⏳ Por crear (Paso 5)
**Rol:** Valida criterios de aceptación  
**Responsabilidades:**
- Recibe código del Dev Angular
- Valida contra CA-NNN (criterios de aceptación en BDD)
- Prueba componentes manualmente
- Verifica casos edge y validaciones
- Valida manejo de errores
- Verifica accesibilidad

**Entrada:** Código implementado + criterios de aceptación  
**Salida:** Reporte de validación o lista de issues

**Validaciones:**
- ✅ Criterios CA-NNN cumplidos
- ✅ Componentes funcionales
- ✅ Validaciones de formulario
- ✅ Manejo de errores robusto
- ✅ Accesibilidad (a11y)

### 6. 🔍 Revisor ([`revisor.agent.md`](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\agents\revisor.agent.md)) - ⏳ Por crear (Paso 5)
**Rol:** Revisión y aprobación de código (ambos stacks)  
**Responsabilidades:**
- Recibe PRs de Dev Angular + Dev Node.js
- **Valida coherencia Frontend ↔ Backend**
- **Valida OpenAPI spec EXACTO**
- Revisa convenciones y calidad de código
- Verifica documentación completa
- Aprueba o sugiere cambios
- Autoriza merge solo si ambos stacks coinciden

**Entrada:** PRs de Dev Angular + Dev Node.js  
**Salida:** Aprobación o comentarios de mejora

**Validaciones:**
- ✅ OpenAPI spec coincide en ambos lados
- ✅ Tipos exactos (frontend = backend DTOs)
- ✅ Calidad de código en ambos stacks
- ✅ Tests pasan en ambos
- ✅ Documentación actualizada

---

## 🔄 Flujo de Coordinación Paso 4

```
Dev Angular (paralelo)              Dev Node.js (paralelo)
├─ Recibe diseño Frontend           ├─ Recibe diseño Backend
├─ Implementa componentes           ├─ Implementa modelos
├─ Implementa servicios HTTP        ├─ Implementa servicios + R001-R005
├─ Validaciones locales             ├─ Validaciones locales
└─ Abre PR                          └─ Abre PR
   ↓                                   ↓
   └─→ Revisor revisa ambos ←─────┘
       ├─ Coherencia F ↔ B
       ├─ OpenAPI exacto
       ├─ Calidad de código
       └─ Merge solo si TODO OK
```

---

## 🚀 Próximos Pasos

1. ✅ Crear Orquestador Master (Paso 3)
2. ✅ Crear Analista (Paso 3)
3. ✅ Crear Arquitecto Frontend (Paso 3.5)
4. ✅ Crear Arquitecto Backend (Paso 3.5)
5. ✅ Crear Desarrollador Angular (Paso 4)
6. ✅ Crear Desarrollador Node.js (Paso 4)
7. ⏳ Crear QA Frontend (Paso 5)
8. ⏳ Crear QA Backend (Paso 5)
9. ⏳ Crear Revisor (Paso 5)

## 🔄 Flujo de Coordinación

```
Usuario → Issue/Solicitud
   ↓
Orquestador (recibe + planifica)
   ↓
Analista (extrae + valida requisitos)
   ↓
Arquitecto (diseña + contrato)
   ↓
Dev (implementa + tests)
   ↓
QA (valida criterios)
   ↓
Revisor (aprueba código)
   ↓
Merge → Retrospectiva
```

---

## 📝 Estructura de un Agente

Cada agente se define en un archivo `.agent.md`:

```markdown
# 🤖 [Nombre Agente]

**Rol:** [Rol y responsabilidades]  
**Entrada:** [Qué recibe]  
**Salida:** [Qué produce]  
**Skills Disponibles:** [Qué procedimientos puede usar]

## Contexto de Dominio

[Información del glosario relevante]

## Procedimiento

1. Paso 1
2. Paso 2
3. ...
n. Paso n

## Criterios de Éxito

- [ ] Criterio 1
- [ ] Criterio 2

## Próximo Agente

Cuando termines, delega a: [Siguiente agente]
```

---

## 🚀 Próximos Pasos

1. ✅ Crear Orquestador Master (Paso 3)
2. ✅ Crear Analista (Paso 3)
3. ✅ Crear Arquitecto Frontend (Paso 3.5)
4. ⏳ Crear Desarrollador Angular (Paso 4)
5. ⏳ Crear QA Frontend (Paso 5)
6. ⏳ Crear Revisor (Paso 5)
7. ⏳ Crear 5 Skills frontend (Paso 6)

---

## 📚 Referencias

- Glosario: `docs/dominio/glosario.md`
- Arquitectura: `docs/arquitectura/`
- Contratos API: `docs/contratos-api/`
- Convenciones: `.github/copilot-instructions.md`
