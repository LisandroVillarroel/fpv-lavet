# 🛠️ Skills - Fábrica de Software LavetOnline

**Versión:** 1.0  
**Ámbito:** fpv-lavet (Frontend Angular)

---

## 🎯 Propósito

Los skills son procedimientos reutilizables que ejecutan tareas específicas. Agentes los usan para realizar trabajo de forma consistente.

**Analogía:** Si agentes son especialistas, skills son sus "herramientas favoritas" que saben usar perfectamente.

---

## 🛠️ Skills Disponibles - fpv-lavet

### 1. 📝 `crear-formulario-angular` - ⏳ Por crear
**Uso:** Crear componentes de formulario reactivo con validación  
**Entrada:**
- Nombre del formulario (ej: "payment")
- Campos requeridos + tipos
- Validaciones personalizadas

**Salida:**
- Componente Angular con FormGroup
- Validadores TypeScript
- Tests unitarios
- HTML template con validación visual

**Convenciones:**
- Usar Reactive Forms (FormGroup)
- PascalCase para clase componente
- kebab-case para archivo
- Validaciones con Zod + Angular validators

---

### 2. 🌐 `consumir-api` - ⏳ Por crear
**Uso:** Crear servicio HTTP para consumir API backend  
**Entrada:**
- Endpoint (ej: "/api/v1/payments")
- Método HTTP (GET, POST, etc.)
- Request/Response schemas (desde OpenAPI)

**Salida:**
- Servicio Angular con HttpClient
- Interceptores de error
- RxJS observables + tipado fuerte
- Tests unitarios mockados

**Convenciones:**
- Nombre: `<dominio>.service.ts`
- Métodos retornan Observable
- Tipado completo sin `any`

---

### 3. ✅ `crear-tests-vitest` - ⏳ Por crear
**Uso:** Escribir tests unitarios para componentes/servicios  
**Entrada:**
- Componente o servicio a testear
- Casos de prueba deseados

**Salida:**
- Suite de tests Vitest
- Mocks para dependencias
- Coverage report

**Convenciones:**
- Archivo: `<componente>.spec.ts`
- describe + it para organizar
- Testing library para componentes

---

### 4. 🎨 `aplicar-material-design` - ⏳ Por crear
**Uso:** Aplicar Material Design a componentes  
**Entrada:**
- Componente a estilizar
- Tipo de control (button, input, card, etc.)

**Salida:**
- Material components
- Validación visual de errores
- Responsive design

---

### 5. 📄 `generar-documentacion-adr` - ⏳ Por crear
**Uso:** Crear Architecture Decision Record  
**Entrada:**
- Título de la decisión
- Contexto + rationale
- Alternativas consideradas

**Salida:**
- ADR formateado
- Ubicado en `docs/arquitectura/adr-NNN-titulo.md`

---

## 📋 Cómo Crear un Skill

**Archivo:** `.github/skills/<nombre>/SKILL.md`

```markdown
# 🛠️ [Nombre del Skill]

## Propósito

[Qué hace y cuándo usarlo]

## Entrada

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| param1 | string | ... |
| param2 | array | ... |

## Salida

[Qué ficheros/artefactos produce]

## Procedimiento

### Paso 1: [Descripción]
```bash
# Comando ejemplo
```

### Paso 2: [Descripción]
[Pasos detallados]

## Convenciones

- [Convención 1]
- [Convención 2]

## Validación

```bash
# Cómo verificar que salió bien
```

## Ejemplos

### Ejemplo 1
[Código/descripción]

### Ejemplo 2
[Código/descripción]

## Notas

[Consideraciones especiales]
```

---

## 🚀 Próximos Skills a Crear (Paso 6)

1. ⏳ crear-formulario-angular (Paso 6)
2. ⏳ consumir-api-con-tipos (Paso 6)
3. ⏳ crear-tests-vitest (Paso 6)
4. ⏳ aplicar-material-design (Paso 6)
5. ⏳ generar-adr (Paso 6)

---

## 📚 Referencias

- Glosario: `docs/dominio/glosario.md`
- Convenciones: `.github/copilot-instructions.md`
- Contratos API: `docs/contratos-api/`
