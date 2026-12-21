# 📐 Documentación de Arquitectura - fpv-lavet

## Propósito

Este directorio contiene decisiones arquitectónicas (ADRs), patrones de diseño, y rationales técnicas para la evolución del proyecto.

## Estructura

```
arquitectura/
├── README.md                          # Este archivo
├── adr-001-openapi-contracts.md       # OpenAPI como contrato API
├── adr-002-features-structure.md      # Organización de features
├── patrones/                          # Patrones reutilizables
│   ├── http-interceptor.md
│   ├── reactive-forms-validation.md
│   └── state-management.md
└── decisiones/                        # Decisiones técnicas pendientes
    └── payments-module-design.md
```

## ADRs (Architecture Decision Records)

Usamos ADRs para documentar decisiones técnicas importantes con:
- **Contexto:** Por qué fue necesario
- **Decisión:** Qué se eligió
- **Consecuencias:** Trade-offs y impacto

## Convención de Nombres

```
adr-<número>-<título>.md
Ej: adr-001-openapi-contracts.md
```

Mantener números secuenciales para facilitar referencia.

## Creación Rápida

Cuando necesites documentar una decisión, copia esta plantilla:

```markdown
# ADR #NNN: [Título Descriptivo]

**Fecha:** YYYY-MM-DD  
**Estado:** [Propuesta | Aceptada | Deprecada]  
**Decisor:** [Nombre/Rol del agente]

## Contexto

[Descripción del problema a resolver]

## Decisión

[Qué se decidió y por qué]

## Consecuencias

### Positivas ✅
- [Beneficio 1]
- [Beneficio 2]

### Negativas ⚠️
- [Trade-off 1]
- [Trade-off 2]

## Alternativas Consideradas

- [Alternativa A]: Razón por la que fue rechazada
- [Alternativa B]: Razón por la que fue rechazada

## Referencias

- [Link a recurso relevante]
- [Link a código relacionado]
```

## Próximas ADRs a Crear

- [ ] ADR #001: OpenAPI Contracts (single source of truth)
- [ ] ADR #002: Feature Organization (carpetas por dominio)
- [ ] ADR #003: State Management Strategy
- [ ] ADR #004: Testing Strategy (unit, integration, e2e)
- [ ] ADR #005: Error Handling y Logging
