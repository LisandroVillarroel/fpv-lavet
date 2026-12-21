# 📖 Glosario - Dominio LavetOnline

**Versión:** 1.0  
**Ámbito:** Fábrica de Software LavetOnline (fpv-lavet + bpg-lavetOnline)

---

## 🏥 Conceptos Principales

### Atención (Appointment/Service)
**Definición:** Una sesión de atención veterinaria otorgada a un paciente (mascota).

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador único |
| `paciente_id` | UUID | Referencia a la mascota |
| `tipo_atencion_id` | UUID | Tipo de servicio (consulta, cirugía, etc.) |
| `fecha_programada` | DateTime | Cuándo se realizará |
| `duracion_estimada_min` | Int | Minutos estimados |
| `valor` | Decimal | Precio base del servicio |
| `estado` | Enum | (programada, en_progreso, completada, cancelada) |
| `observaciones` | String | Notas adicionales |
| `descuentos_aplicados` | Array[Descuento] | Descuentos aplicados al valor |
| `valor_final` | Decimal | Valor_base - descuentos |

**Ejemplos:**
- Consulta general: $30.000
- Cirugía esterilización: $150.000
- Examen de laboratorio: $45.000

---

### Tipo de Atención (Service Type)
**Definición:** Categoría de servicio que puede ofrecerse.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador |
| `nombre` | String | Nombre del servicio |
| `descripcion` | String | Qué incluye |
| `valor_base` | Decimal | Precio por defecto |
| `duracion_estimada_min` | Int | Tiempo típico |
| `requiere_cita_previa` | Boolean | Si se debe agendar |
| `categoria` | Enum | (consulta, cirugía, laboratorio, dental, etc.) |
| `activo` | Boolean | Si está disponible |

---

### Paciente (Patient/Pet)
**Definición:** Animal (mascota) bajo atención.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador |
| `nombre` | String | Nombre de la mascota |
| `especie` | Enum | (canino, felino, roedor, etc.) |
| `raza` | String | Raza específica |
| `fecha_nacimiento` | Date | Edad calculada |
| `peso_kg` | Decimal | Peso actual |
| `propietario_id` | UUID | Usuario dueño |
| `historial_atenciones` | Array[Atención] | Todas las atenciones |
| `alergias` | String | Alergias conocidas |
| `medicamentos_actuales` | Array[String] | Medicinas en uso |

---

### Pago (Payment)
**Definición:** Transacción monetaria por una atención.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador |
| `atencion_id` | UUID | Atención a la que corresponde |
| `monto_base` | Decimal | Valor original |
| `descuentos` | Array[Descuento] | Descuentos aplicados |
| `monto_final` | Decimal | Monto a cobrar |
| `metodo_pago` | Enum | (efectivo, tarjeta, transferencia, otro) |
| `estado` | Enum | (pendiente, completado, rechazado, cancelado) |
| `fecha_pago` | DateTime | Cuándo se pagó |
| `referencia_transaccion` | String | ID de pasarela de pago |
| `comprobante_url` | String | URL del recibo digital |

**Estados:**
- `pendiente`: Espera ser pagado
- `completado`: Pago procesado exitosamente
- `rechazado`: Falló (fondos insuficientes, datos inválidos, etc.)
- `cancelado`: Cancelado por usuario

---

### Descuento (Discount)
**Definición:** Reducción aplicada al valor de una atención.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador |
| `codigo` | String | Código único (ej: LAVET10) |
| `descripcion` | String | Razón del descuento |
| `tipo` | Enum | (porcentaje, fijo) |
| `valor` | Decimal | % o monto |
| `minimo_aplicable` | Decimal | Monto mínimo para aplicar |
| `maximo_aplicable` | Decimal | Monto máximo posible |
| `vigente_desde` | Date | Inicio de validez |
| `vigente_hasta` | Date | Fin de validez |
| `cantidad_usos` | Int | Veces usadas |
| `limite_usos` | Int | Máximo de usos (null = ilimitado) |
| `activo` | Boolean | Si puede aplicarse |

**Ejemplos:**
- Descuento por referencia: 10% (máximo $20.000)
- Descuento cliente antiguo: $5.000 fijo
- Black Friday: 15% (válido 2026-11-28 a 2026-12-01)

---

### Usuario (User)
**Definición:** Persona que interactúa con el sistema.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | Identificador |
| `email` | String | Email único |
| `nombre_completo` | String | Nombre |
| `telefono` | String | Contacto |
| `rol` | Enum | (cliente, veterinario, admin, empleado) |
| `estado` | Enum | (activo, inactivo, suspendido) |
| `fecha_registro` | DateTime | Cuándo se registró |
| `preferencias` | Object | Notificaciones, idioma, etc. |

**Roles:**
- `cliente`: Dueño de mascota que compra servicios
- `veterinario`: Profesional que atiende
- `admin`: Administración del sistema
- `empleado`: Recepción, asistencia

---

## 💰 Reglas de Negocio - Pagos

### R001: Valor de Atención
> El valor de una atención es: `valor_base + ajustes_específicos - descuentos`

### R002: Descuentos Acumulables
> Se pueden aplicar múltiples descuentos. El orden: descuentos fijos primero, luego porcentuales.

**Fórmula:**
```
1. valor_sin_descuento = tipo_atencion.valor_base + extras
2. aplicar descuentos fijos → valor_intermedio
3. aplicar descuentos porcentuales → valor_final
4. valor_final >= 0 (nunca negativo)
```

### R003: Límites de Descuento
> Un descuento no puede reducir el monto total por debajo de un mínimo (ej: 20% del valor original).

### R004: Cancelación
> Si una atención se cancela dentro de 24hs antes, se devuelve 80% del pago. Después de 24hs, se devuelve 0%.

### R005: Reembolso
> Los reembolsos se procesan en el mismo método de pago original.

---

## 🔄 Flujos Principales

### Flujo: Crear Atención + Pago

```
1. Cliente selecciona tipo_atencion
2. Sistema calcula valor_base
3. Cliente ingresa código_descuento (opcional)
4. Sistema valida y aplica descuentos → valor_final
5. Sistema muestra valor_final + detalles
6. Cliente confirma y paga
7. Se registra pago con estado "completado"
8. Se envía comprobante por email
9. Atención queda lista para agendar
```

### Flujo: Aplicar Descuento

```
1. Usuario ingresa código_descuento
2. Backend valida:
   - ¿Código existe?
   - ¿Está activo?
   - ¿No ha expirado?
   - ¿Quedan usos disponibles?
   - ¿Monto mínimo cumplido?
3. Si todo OK: aplicar descuento
4. Si algo falla: mostrar error específico
5. Recalcular valor_final
6. Mostrar ahorro al cliente
```

---

## 🎯 Próximos Términos a Documentar

- [ ] Clínica / Centro Veterinario
- [ ] Inventario (medicinas, insumos)
- [ ] Receta Médica
- [ ] Historial Médico
- [ ] Reporte de Atenciones
- [ ] Configuración de Empresa

---

## 📞 Contacto

¿Términos a aclarar o faltan conceptos? Contacta al equipo de dominio.
