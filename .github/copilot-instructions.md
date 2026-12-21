# 🏭 Instrucciones Globales - Fábrica de Software LavetOnline

**Versión:** 1.1  
**Ámbito:** Todos los agentes en fpi-lavet + fpv-lavet + bpg-lavetOnline  
**Última actualización:** 2026-12-21

---

## 🎯 Propósito

Estas instrucciones definen las reglas, convenciones y flujos de trabajo para la **fábrica de software con IA** de LavetOnline. Garantizan:
- ✅ Consistencia en desarrollo frontend y backend
- ✅ Calidad de código mediante validaciones automáticas
- ✅ Coordinación sin fricciones entre equipos
- ✅ Documentación y trazabilidad de cada decisión
- ✅ Ejecución token-eficiente en cada tarea

---

## ⚡ Modo Factory Lite (Token-Eficiente)

Antes de ejecutar cualquier tarea:
1. Aplicar [PROTOCOLO-TOKEN-MINIMO.md](C:\proyectos\Proyecto-lavetOnline\fpv-lavet\.github\factory-lite\PROTOCOLO-TOKEN-MINIMO.md)
2. Elegir solo el/los repositorios involucrados
3. Entregar salida compacta (sin repetir contexto)

---

## 📋 Reglas Fundamentales

### 1. **Convenciones de Naming**

#### TypeScript/JavaScript
```
Variables y funciones: camelCase
  ✅ createPaymentOrder(), getUserName()
  ❌ create_payment_order(), CreatePaymentOrder()

Clases y interfaces: PascalCase
  ✅ PaymentService, IPaymentRequest
  ❌ paymentService, payment_service

Constantes: UPPER_SNAKE_CASE
  ✅ DEFAULT_TIMEOUT = 5000
  ❌ defaultTimeout, default_timeout

Archivos de componentes Angular: kebab-case + .component.ts
  ✅ payment-form.component.ts
  ❌ paymentForm.component.ts, PaymentForm.component.ts
```

#### Branches Git
```
Formato: <tipo>/<referencia>-<descripción>
  ✅ feat/pay-001-payment-module
  ✅ fix/pay-002-discount-calculation
  ✅ docs/pay-003-payment-api-contract
  ❌ payment-module, feature-payments
```

#### Commits
```
Formato: <tipo>: <descripción corta> (#<issue>)
  ✅ feat: add payment form component (#123)
  ✅ fix: correct discount percentage calculation (#124)
  ✅ docs: document OpenAPI payment contract (#125)

Tipos: feat, fix, docs, refactor, test, ci, chore
```

### 2. **Calidad de Código**

**fpv-lavet (Angular):**
- ✅ Pasar `npm run lint` sin warnings
- ✅ Pasar `npm run build` exitosamente
- ✅ Pasar `npm test` con >80% coverage
- ✅ Usar OnPush change detection (recomendado)
- ✅ Tipado fuerte: sin `any` a menos que sea justificado

**bpg-lavetOnline (Node.js):**
- ✅ Pasar `npm run lint` sin warnings
- ✅ Pasar `npm run build` exitosamente
- ✅ Pasar pruebas unitarias
- ✅ Responder según OpenAPI spec validado

### 3. **Validaciones Obligatorias**

Antes de mergear cualquier PR:

```bash
# fpv-lavet
npm run lint      # ESLint + import checker
npm run build     # Compilación Angular
npm test          # Vitest

# bpg-lavetOnline
npm run lint      # ESLint + Prettier
npm run build     # Compilación TypeScript
```

### 4. **Coordinación Frontend-Backend (OpenAPI Contracts)**

**Regla:**
- 🔵 **Frontend** lee `docs/contratos-api/<modulo>.openapi.yaml`
- 🟢 **Backend** implementa exactamente según el contrato
- 🤝 **Ambos** lanzan PR cuando están listos
- ✅ **CI/CD** valida que ambos implementen el contrato

**Flujo:**
```
1. Especificar endpoint en OpenAPI spec (acordado por ambos)
2. Frontend moquea respuesta según spec
3. Backend implementa endpoint exacto
4. CI valida coincidencia
5. Merge simultáneo (o secuencial según coordinación)
```

### 5. **Estructura de Carpetas - Convención**

#### fpi-lavet (Gateway Angular)
```
src/
├── app/
│   ├── core/              # Auth, session, guards, navegación cross-app
│   ├── features/auth/     # Login y acceso
│   └── shared/            # Interfaces y utilidades compartidas
├── environments/          # URLs de apps y backend
└── app.routes.ts          # Punto de entrada/ruteo inicial
```

#### fpv-lavet (Angular)
```
src/
├── app/
│   ├── core/              # Servicios globales, guards
│   ├── features/          # Módulos por dominio (payments, users, etc.)
│   │   └── <dominio>/
│   │       ├── pages/     # Componentes de ruta
│   │       ├── components/# Componentes reutilizables
│   │       ├── services/  # Lógica de negocio
│   │       └── models/    # Interfaces/tipos
│   ├── shared/            # Componentes, pipes, directives globales
│   └── app.config.ts      # Configuración Angular
├── environments/          # Variables de entorno
└── styles/                # Estilos globales

docs/
├── arquitectura/          # Decisiones arquitectónicas
├── dominio/               # Glosario, conceptos de negocio
└── contratos-api/         # OpenAPI specs
```

#### bpg-lavetOnline (Node.js)
```
src/
├── config/                # Configuración (DB, JWT, etc.)
├── core/                  # Middlewares, error handling
├── modules/               # Módulos por dominio
│   └── <dominio>/
│       ├── controllers/   # Controladores HTTP
│       ├── services/      # Lógica de negocio
│       ├── models/        # Esquemas Mongoose
│       └── routes/        # Rutas Express
├── shared/                # Utilidades, tipos globales
├── types/                 # Interfaces TypeScript
└── server.ts              # Entry point

docs/
├── contratos-api/         # Implementación de OpenAPI
└── dominio/               # Modelos de datos, reglas negocio
```

### 6. **Comunicación Agente-Agente**

Cuando un agente delega a otro:

```
De: Agente A
Para: Agente B
Formato:
  ---
  **Contexto:** [breve resumen]
  **Tarea:** [descripción clara]
  **Restricciones:** [qué NO hacer]
  **Criterios de éxito:** [cómo validar]
  **Archivo de salida:** [donde dejar resultado]
  ---
```

### 7. **Documentación de Decisiones**

Cada decisión técnica importante debe registrarse:

```
Archivo: docs/arquitectura/adr-<número>-<título>.md

# ADR #001: Usar OpenAPI para Contratos API

## Contexto
Frontend y backend necesitan coordinación clara.

## Decisión
Usar OpenAPI 3.0 como single source of truth.

## Consecuencias
✅ Contrato explícito, validable
✅ Generación de tipos TypeScript
❌ Requiere disciplina de mantener spec actualizado
```

---

## 🔄 Flujo de Desarrollo (Resumen)

```
1. Issue creado en GitHub (con plantilla nueva-feature.prompt.md)
   ↓
2. Orquestador asigna a agentes especializados
   ↓
3. Analista revisa requisitos + dominio
   ↓
4. Arquitecto diseña solución (OpenAPI si es API)
   ↓
5. Desarrollador implementa con skill correspondiente
   ↓
6. QA valida contra criterios
   ↓
7. Revisor verifica código + documentación
   ↓
8. PR merged + retrospectiva
```

---

## 📚 Recursos Clave

- **Dominio:** `docs/dominio/glosario.md`
- **Contratos API:** `docs/contratos-api/`
- **Arquitectura:** `docs/arquitectura/`
- **Agentes:** `.github/agents/`
- **Skills:** `.github/skills/`

---

## 🚀 Próximos Pasos

1. ✅ Crear Orquestador Master
2. ⏳ Crear agentes especializados (Analista, Arquitecto, Dev, QA)
3. ⏳ Crear skills reutilizables
4. ⏳ Implementar GitHub Actions para validaciones
5. ⏳ Ejecutar piloto: módulo pagos
