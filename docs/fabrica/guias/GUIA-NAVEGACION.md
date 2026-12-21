# 📚 Guía de Navegación - Fábrica de Software LavetOnline

**Versión:** 1.0  
**Creada:** 2026-12-15 (Paso 2)

---

## 🗺️ Mapa de Documentación

### **1️⃣ Punto de Entrada: 3 Proyectos**

#### **Gateway de Entrada (Nuevo)**
- 🟣 **fpi-lavet (Portal/Login):** [fpi-lavet/README.md](C:\proyectos\Proyecto-lavetOnline\fpi-lavet\README.md)
  - Login y autenticación inicial
  - Gestión de sesión
  - Redirección a sistemas destino

#### **Instrucciones Globales** (START HERE!)
- 🟣 **Gateway:** [fpi-lavet/.github/copilot-instructions.md](C:\proyectos\Proyecto-lavetOnline\fpi-lavet\.github\copilot-instructions.md)
  - Reglas del portal de entrada
  - Flujo login y handoff de token

- 🔵 **Frontend:** [fpv-lavet/.github/copilot-instructions.md](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\copilot-instructions.md)
  - Convenciones TypeScript/Angular
  - Validaciones frontend
  - Estructura de carpetas

- 🟢 **Backend:** [bpg-lavetOnline/.github/copilot-instructions.md](C:\proyectos\Proyecto-lavetOnline\bpg-lavetOnline\.github\copilot-instructions.md)
  - Convenciones Node.js/Express
  - Validaciones backend
  - Modelos MongoDB

#### **Modo Token-Eficiente (Nuevo)**
- ⚡ [Factory Lite - Protocolo Token Mínimo](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\factory-lite\PROTOCOLO-TOKEN-MINIMO.md)

---

### **2️⃣ Comprensión del Dominio**

#### **Glosario Compartido** (Concepto único, dos referencias)
- 📖 **Maestro (fuente de verdad):** [fpv-lavet/docs/dominio/glosario.md](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\docs\dominio\glosario.md)
  - Conceptos: Atención, Pago, Descuento, Paciente, Usuario
  - Reglas de negocio
  - Flujos principales

- 📖 **Backend (referencia):** [bpg-lavetOnline/docs/dominio/glosario.md](C:\proyectos\Proyecto-lavetOnline\bpg-lavetOnline\docs\dominio\glosario.md)
  - Extracto del maestro
  - Link al archivo completo

---

### **3️⃣ Especificación Técnica: Contratos API**

#### **Frontend → Backend Coordination**
- 🔵 **Especificación (Template):** [fpv-lavet/docs/contratos-api/README.md](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\docs\contratos-api\README.md)
  - Propósito y uso
  - Plantilla OpenAPI 3.0
  - Versionado

- 🟢 **Implementación:** [bpg-lavetOnline/docs/contratos-api/README.md](C:\proyectos\Proyecto-lavetOnline\bpg-lavetOnline\docs\contratos-api\README.md)
  - Instrucciones backend
  - Validación de contratos

#### **Próximos Contratos a Crear:**
- [ ] `pagos.openapi.yaml` (prioridad: módulo piloto)
- [ ] `atenciones.openapi.yaml`
- [ ] `pacientes.openapi.yaml`

---

### **4️⃣ Decisiones Arquitectónicas**

#### **ADRs (Architecture Decision Records)**
- 🔵 **Solo Frontend:** [fpv-lavet/docs/arquitectura/README.md](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\docs\arquitectura\README.md)
  - Framework para registrar decisiones
  - Próximos ADRs a crear

---

### **5️⃣ Especialistas (Agentes)**

#### **Frontend Specialists**
- 🔵 **Agentes fpv-lavet:** [fpv-lavet/.github/agents/README.md](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\agents\README.md)

| Agente | Rol | Entrada | Salida |
|--------|-----|---------|--------|
| 🎭 Orquestador Master | Coordinador | Issue/conversación | Plan desglosado |
| 📋 Analista | Extrae requisitos | Descripción tarea | Requisitos validados |
| 🏗️ Arquitecto Frontend | Diseña solución | Requisitos | Diseño + OpenAPI |
| 💻 Dev Angular | Implementa | Diseño | Código + tests |
| 🧪 QA Frontend | Valida criterios | Código | Reporte validación |
| 🔍 Revisor | Aprueba código | PR | Aprobación/comentarios |

#### **Backend Specialists**
- 🟢 **Agentes bpg-lavetOnline:** [bpg-lavetOnline/.github/agents/README.md](C:\proyectos\Proyecto-lavetOnline\bpg-lavetOnline\.github\agents\README.md)

| Agente | Rol | Entrada | Salida |
|--------|-----|---------|--------|
| 🏗️ Arquitecto Backend | Diseña solución | OpenAPI + requisitos | Diseño + modelos |
| 💻 Dev Node.js | Implementa | Diseño | Código + tests |
| 🧪 QA Backend | Valida contrato | Código | Reporte validación |

---

### **6️⃣ Procedimientos Reutilizables (Skills)**

#### **Frontend Skills**
- 🔵 **Skills fpv-lavet:** [fpv-lavet/.github/skills/README.md](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\skills\README.md)

| Skill | Uso |
|-------|-----|
| `crear-formulario-angular` | Componentes formulario reactivo |
| `consumir-api` | Servicios HTTP tipados |
| `crear-tests-vitest` | Tests unitarios |
| `aplicar-material-design` | Estilos Material |
| `generar-documentacion-adr` | Crear ADRs |

#### **Backend Skills**
- 🟢 **Skills bpg-lavetOnline:** [bpg-lavetOnline/.github/skills/README.md](C:\proyectos\Proyecto-lavetOnline\bpg-lavetOnline\.github\skills\README.md)

| Skill | Uso |
|-------|-----|
| `crear-endpoint-express` | Endpoints HTTP |
| `crear-modelo-mongoose` | Esquemas MongoDB |
| `implementar-autenticacion` | JWT + Roles |
| `crear-tests-jest` | Tests backend |
| `generar-documentacion-adr` | Crear ADRs |

---

### **7️⃣ Estado de Implementación (Progress)**

#### **Paso 2: Completado ✅**
- [x] Crear estructura base
- [x] Crear instrucciones globales (frontend + backend)
- [x] Crear glosario de dominio
- [x] Crear framework de contratos API
- [x] Crear framework de ADRs
- [x] Documentar agentes (roles)
- [x] Documentar skills (propósito)

#### **Paso 3: Completado ✅**
- [x] Crear Orquestador Master
- [x] Crear Analista

#### **Paso 3.5: Completado ✅**
- [x] Crear Arquitecto Frontend
- [x] Crear Arquitecto Backend

#### **Paso 4: Completado ✅**
- [x] Crear Dev Angular
- [x] Crear Dev Node.js

#### **Paso 5: Próximo** ⏳
- [ ] Crear QA Frontend
- [ ] Crear QA Backend
- [ ] Crear Revisor

#### **Paso 6: Después** ⏳
- [ ] Crear 10 Skills
- [ ] Crear Contrato OpenAPI Pagos
- [ ] Crear agentes backend completos

#### **Paso 7-8: Validación** ⏳
- [ ] Crear agentes QA + Skills
- [ ] Ejecutar piloto: módulo pagos
- [ ] GitHub Actions CI/CD
- [ ] Retrospectiva y mejoras

---

## 👥 Por Rol: Qué leer según tu rol

### 🤖 Si eres Agente de IA (Orquestador, Analista, Arquitecto, Dev, QA)

**Paso 1: Entender el contexto**
1. Lee: `.github/copilot-instructions.md` (tus reglas globales)
2. Lee: `docs/dominio/glosario.md` (conceptos de dominio)

**Paso 2: Entender tu rol**
1. Ve a: `.github/agents/README.md` (descripción de todos los agentes)
2. Lee: tu archivo `.github/agents/<tu-rol>.agent.md`
3. Busca: ejemplos prácticos en tu archivo

**Paso 3: Pedir ayuda a otro agente**
1. Lee: `.github/agents/README.md` (para identificar al agente correcto)
2. Lee: ese agente `.agent.md` (para ver qué espera recibir)
3. Envía: mensaje estructurado con contexto completo

**Paso 4: Crear documentos**
1. Consulta: `docs/arquitectura/` (plantillas ADR)
2. Consulta: `docs/contratos-api/` (plantillas OpenAPI)
3. Crea: documento en carpeta `docs/<tipo>/<id>-<titulo>.md`

**Paso 5: Comunicar progreso**
1. Registra: cambios en `.github/progress/<id>.md` (si aplica)
2. Comenta: en GitHub Issue con resumen
3. Vincula: documentos creados

---

### 👤 Si eres Usuario/Lisandro (PM, Product Owner)

**Para entender qué es esto:**
1. Lee: `guias/GUIA-NAVEGACION.md` (este archivo) 👈
2. Lee: `estado/ESTADO-FABRICA.md` (estado actual de proyectos)
3. Lee: `pasos/PASO-2-ESTRUCTURA-BASE.md` (estructura creada)
4. Lee: `pasos/PASO-3-ORQUESTADOR-ANALISTA.md` (cómo funciona)
5. Lee: `pasos/PASO-3.5-ARQUITECTOS.md` (cómo diseñan frontend y backend)
6. Lee: `estrategia/Lavet-Software-Factory-v1.pdf` (visión estratégica)

**Para solicitar un feature:**
1. Opción A: Abre GitHub Issue (Orquestador lo recibe)
2. Opción B: Crea archivo `.prompt.md` en rama
3. Opción C: Conversa directamente con Copilot
   
El Orquestador clasificará, designará agentes, y coordinará todo.

**Para monitorear progreso:**
1. Consulta: `pasos/` (documento de progreso actual)
2. Consulta: GitHub Issues (cada feature tiene issue)
3. Consulta: `.github/progress/` (si existe carpeta)

**Para cambiar arquitectura:**
1. Lee: archivo `.agent.md` del agente a cambiar
2. Propón cambios: comenta en GitHub o envía mensaje
3. Actualiza: Copilot lo incorpora en próximos ciclos

---

### 👨‍💻 Si eres Revisor de Código (Lisandro, o Tech Lead)

**Para revisar trabajo de Dev Angular:**
1. Lee: `docs/disenos-tecnicos/frontend/<id>-*.md` (design que implementó)
2. Verifica: checklist en archivo `.agent.md` del Dev
3. Valida: PR contra Angular conventions
4. Busca: cambios en `src/app/` y `src/services/`
5. Verifica: tests en `src/tests/`

**Para revisar trabajo de Dev Node.js:**
1. Lee: `docs/disenos-tecnicos/backend/<id>-*.md` (design que implementó)
2. Verifica: checklist en archivo `.agent.md` del Dev
3. Valida: PR contra Node.js conventions
4. Busca: cambios en `src/models/`, `src/routes/`, `src/services/`
5. Verifica: tests en `test/`
6. Valida: OpenAPI spec exacto en `docs/contratos-api/`

**Para revisar coherencia Frontend ↔ Backend:**
1. Lee: OpenAPI spec en `docs/contratos-api/`
2. Verifica: Frontend consume exactamente según spec
3. Verifica: Backend implementa exactamente según spec
4. Valida: tipos TypeScript en frontend = DTOs en backend

---

### 🏗️ Si eres Arquitecto de Software

**Para entender la estrategia completa:**
1. Lee: `estrategia/Lavet-Software-Factory-v1.pdf` (visión general)
2. Lee: `pasos/PASO-2-ESTRUCTURA-BASE.md` (estructura establecida)
3. Lee: `pasos/PASO-3-ORQUESTADOR-ANALISTA.md` (flujo de requisitos)
4. Lee: `pasos/PASO-3.5-ARQUITECTOS.md` (cómo diseñan arquitectos)

**Para crear ADRs:**
1. Ve a: `docs/arquitectura/`
2. Usa: plantilla `ADR-NNN.md`
3. Documenta: decisión, alternativas, rationale, consecuencias
4. Registra: cambios en `.github/progress/` si es mayor

**Para diseñar contratos OpenAPI:**
1. Ve a: `docs/contratos-api/`
2. Usa: template en `README.md`
3. Valida: tipos de ambos stacks sean iguales
4. Registra: versión en archivo (OpenAPI 3.0.3 v1.0, etc)

**Para mejorar la fábrica:**
1. Lee: `pasos/` (documenta qué funcionó y qué no)
2. Propón: cambios en instrucciones, agentes o skills
3. Valida: cambios contra ejemplos reales
4. Documenta: lecciones en retrospectivas

---

## 📊 Resumen Ejecutivo

| Elemento | fpv-lavet | bpg-lavetOnline | Estado |
|----------|-----------|-----------------|---------|
| Instrucciones | ✅ | ✅ | Completo |
| Glosario | ✅ | ✅ (ref) | Completo |
| Contratos API | 🔵 Template | 🟢 Impl | Framework |
| Arquitectura (ADRs) | ✅ | — | Framework |
| **Orquestador Master** | ✅ | — | Completo |
| **Analista** | ✅ | — | Completo |
| **Arquitecto Frontend** | ✅ | — | Completo |
| **Arquitecto Backend** | — | ✅ | Completo |
| **Dev Angular** | ✅ | — | Completo |
| **Dev Node.js** | — | ✅ | Completo |
| QA Frontend | ⏳ | — | Próximo |
| QA Backend | — | ⏳ | Próximo |
| Revisor | ⏳ | — | Próximo |
| Skills | 🛠️ 5 skills | 🛠️ 5 skills | Documentado |
| **Implementación** | ✅ | ✅ | Paso 4 ✅ |

---

## 🎯 Próximo Paso: Paso 5

**Crear QA + Revisor**

```bash
Ubicación: 
  - fpv-lavet/.github/agents/qa-frontend.agent.md
  - bpg-lavetOnline/.github/agents/qa-backend.agent.md
  - fpv-lavet/.github/agents/revisor.agent.md
Propósito: Validar criterios y coherencia F ↔ B
Estado: ⏳ Por crear
Timeline: 2-3 horas
```

---

## 📞 Contacto / Dudas

¿Preguntas sobre estructura o navegación?
- Revisar esta guía
- Leer instrucciones globales del stack
- Consultar glosario de dominio

¿Listo para Paso 5? → **¡Avísale a Lisandro!** 🚀
