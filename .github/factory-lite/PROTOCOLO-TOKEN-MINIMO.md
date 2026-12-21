# ⚡ Protocolo Token Mínimo (Factory Lite)

Objetivo: reducir consumo de tokens sin perder calidad.

## Reglas obligatorias

1. **Respuesta compacta**: máximo 6 secciones y 12 bullets por entrega.
2. **Sin repetición**: no repetir contexto ya confirmado.
3. **Lectura selectiva**: abrir solo archivos impactados.
4. **Delegación mínima**: activar solo el agente estrictamente necesario.
5. **Plan corto**: 3-5 pasos, sin narrativa extensa.
6. **Cambios pequeños**: editar solo archivos requeridos.
7. **Validación mínima suficiente**:
   - Docs: sin build/test.
   - Código: lint/build/test solo en el repo afectado.
8. **Salida estándar**:
   - Qué se cambió
   - Dónde
   - Validación
   - Siguiente paso

## Política por tipo de tarea

- **Solo documentación**: 1 agente, 1 repo, sin análisis cruzado largo.
- **Bug simple**: 1 repo + 1 validación objetivo.
- **Feature multi-repo**: máximo 3 entregables (fpi/fpv/bpg), uno por repositorio.
- **Refactor grande**: dividir por lotes y cerrar cada lote antes de abrir otro.

## Ruteo rápido de repositorios

- `fpi-lavet`: puerta de entrada (login, sesión, navegación entre apps, handoff de token).
- `fpv-lavet`: app veterinaria (frontend operativo).
- `bpg-lavetOnline`: API/backend (datos, reglas, seguridad).
