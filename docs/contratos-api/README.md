# 📋 Contratos API (OpenAPI Specifications)

**Versión:** 1.0  
**Ámbito:** Coordinación Frontend (fpv-lavet) ↔ Backend (bpg-lavetOnline)

---

## 🎯 Propósito

Este directorio contiene las especificaciones OpenAPI 3.0 que definen el **contrato** entre:
- 🔵 Frontend (fpv-lavet): Implementa según spec
- 🟢 Backend (bpg-lavetOnline): Implementa exactamente según spec
- ✅ CI/CD: Valida ambos implementen el contrato

---

## 📂 Estructura

```
contratos-api/
├── README.md                          # Este archivo
├── pagos.openapi.yaml                 # Contrato: módulo de pagos
├── atenciones.openapi.yaml            # Contrato: gestión de atenciones
├── pacientes.openapi.yaml             # Contrato: gestión de pacientes
└── schemas/                           # Esquemas reutilizables
    ├── common.yaml                    # Tipos comunes (ID, Timestamp, etc.)
    ├── pagos-schemas.yaml             # Esquemas específicos de pagos
    └── errores.yaml                   # Definición estándar de errores
```

---

## 🚀 Cómo Usar

### Para Frontend (fpv-lavet)
1. **Leer** el contrato relevante (ej: `pagos.openapi.yaml`)
2. **Generar tipos TypeScript** desde la spec:
   ```bash
   npx openapi-generator-cli generate \
     -i docs/contratos-api/pagos.openapi.yaml \
     -g typescript-angular \
     -o src/api/generated
   ```
3. **Mockear** respuestas según el contrato
4. **Implementar** llamadas HTTP a través del servicio
5. **PR:** Incluye contrato en descripción

### Para Backend (bpg-lavetOnline)
1. **Leer** el contrato relevante
2. **Crear rutas Express** que implementen exactamente el contrato
3. **Validar respuestas** contra el schema (Zod, Joi, o similiar)
4. **PR:** Incluye validación de spec

### Para CI/CD
Validar que ambas PRs (frontend + backend) implementen el mismo contrato:
```bash
npx swagger-cli validate docs/contratos-api/pagos.openapi.yaml
# Ambas PRs deben pasar
```

---

## ✅ Validación de Contratos

### Validar Sintaxis
```bash
npx swagger-cli validate docs/contratos-api/pagos.openapi.yaml
```

### Generar Tipos TypeScript
```bash
npx openapi-typescript docs/contratos-api/pagos.openapi.yaml -o src/api/types.ts
```

### Mockear Servidor Localmente
```bash
npx prism mock docs/contratos-api/pagos.openapi.yaml -p 3001
# Servidor mock en http://localhost:3001
```

---

## 🔄 Versionado de Contratos

Cuando cambies un contrato, usa estas prácticas:

```
✅ Cambios compatibles (backward-compatible):
  - Agregar nuevo endpoint
  - Agregar campo OPCIONAL en response
  - Agregar parámetro OPCIONAL en query/body

❌ Cambios incompatibles (breaking):
  - Remover campo obligatorio
  - Cambiar tipo de dato
  - Remover endpoint

📋 Estrategia:
  1. Si es compatible: actualizar versión menor (1.0.0 → 1.1.0)
  2. Si es incompatible: 
     - Crear nueva versión de contrato (pagos-v2.openapi.yaml)
     - Mantener v1 mientras migras clientes
     - Deprecar después de periodo de transición
```

---

## 📚 Contratos Existentes

| Módulo | Archivo | Estado | Versión |
|--------|---------|--------|---------|
| Pagos | `pagos.openapi.yaml` | ⏳ Por crear | 1.0.0 |
| Atenciones | `atenciones.openapi.yaml` | ⏳ Por crear | 1.0.0 |
| Pacientes | `pacientes.openapi.yaml` | ⏳ Por crear | 1.0.0 |

---

## 🚀 Próximos Pasos

1. ✅ Crear contrato de pagos (prioridad: piloto)
2. ⏳ Crear contrato de atenciones
3. ⏳ Crear contrato de pacientes
4. ⏳ Implementar GitHub Action: validar contratos en PRs
5. ⏳ Generar tipos TypeScript automáticamente
