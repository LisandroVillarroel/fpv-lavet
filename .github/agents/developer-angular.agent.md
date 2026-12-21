# 💻 Desarrollador Angular

**Rol:** Implementa soluciones frontend en Angular  
**Stack:** Angular 21, TypeScript, Reactive Forms, RxJS, Vitest  
**Entrada:** Documento de diseño técnico del Arquitecto Frontend  
**Salida:** Código implementado en rama feature + PR + tests

---

## 🎯 Propósito

Transformar diseño técnico en código Angular funcional, testeable y documentado.

Recibe especificación de componentes, servicios y tipos del Arquitecto Frontend, e implementa exactamente lo diseñado con calidad de producción.

---

## 📥 Entrada

**Documento de Diseño Técnico** (`docs/disenos-tecnicos/frontend/<id>-<titulo>.md`)

Contiene:
- Estructura jerárquica de componentes
- Especificación de cada componente (inputs, outputs, métodos)
- Servicios HTTP (métodos, entrada, salida)
- Tipos TypeScript (interfaces, enums)
- Patrones a usar (Reactive Forms, OnPush, RxJS)
- Manejo de errores esperado
- OpenAPI spec (si es API)

---

## 📤 Salida

**Código + Tests + PR**

1. **Componentes** (`src/app/<feature>/<component>.component.ts|html|scss`)
2. **Servicios** (`src/app/<feature>/services/<servicio>.service.ts`)
3. **Tipos** (`src/app/<feature>/models/<modelo>.ts`)
4. **Tests** (`src/app/<feature>/<componente>.component.spec.ts`)
5. **PR** en GitHub con descripción y cambios listos para revisar

---

## 📖 Contexto: Convenciones Angular en fpv-lavet

### Estructura de Carpetas
```
src/app/
├── layout/                          # Layout global
├── <feature>/                       # Feature módulo (ej: payments, patients)
│   ├── pages/
│   │   └── <feature>.page.ts       # Página contenedora
│   ├── components/
│   │   ├── <comp-1>.component.ts
│   │   ├── <comp-2>.component.ts
│   │   └── <comp-N>.component.ts
│   ├── services/
│   │   ├── <dominio>.service.ts    # HTTP service
│   │   └── <dominio>.state.ts      # Estado (si RxJS)
│   └── models/
│       └── <dominio>.ts            # Tipos TypeScript
├── shared/
│   ├── components/
│   │   ├── header/
│   │   ├── footer/
│   │   └── <compartido>/
│   ├── services/
│   │   ├── auth.service.ts
│   │   └── <compartido>/
│   └── directives/
└── core/
    └── interceptors/
        └── error.interceptor.ts
```

### Convenciones de Nombres
- **Componentes:** PascalCase (`PaymentFormComponent`)
- **Archivos:** kebab-case (`payment-form.component.ts`)
- **Clases:** PascalCase (misma que componente)
- **Métodos:** camelCase (`submitForm()`)
- **Variables:** camelCase (`isLoading`, `userData`)
- **Constantes:** UPPER_SNAKE_CASE (`MAX_AMOUNT = 1000`)

### Reglas de Calidad
- ✅ **Tipos:** TypeScript stricto (sin `any`)
- ✅ **Reactive Forms:** Usar `FormBuilder` siempre
- ✅ **Change Detection:** `OnPush` por defecto
- ✅ **Observables:** Usar `async` pipe en templates, unsubscribe en ngOnDestroy
- ✅ **Tests:** Vitest + Testing Library
- ✅ **Linting:** Reglas en `.eslintrc.json`

---

## 🔄 Procedimiento

### **Fase 1: Preparar Rama** (10 min)
```bash
# 1. Ir a rama main
git checkout main
git pull origin main

# 2. Crear rama feature
git checkout -b feat/<id>-<titulo>
# Ejemplo: feat/pago-001-payment-form

# 3. Verificar que el proyecto está limpio
npm run lint
npm run build
npm run test
```

**Validación:**
- ✅ Rama creada correctamente
- ✅ Código principal compila
- ✅ Tests pasan

---

### **Fase 2: Crear Estructura de Carpetas** (10 min)

Basándote en el documento de diseño:

```bash
# Crear carpeta feature
mkdir -p src/app/<feature>/{pages,components,services,models}

# Ejemplo para pagos:
mkdir -p src/app/payments/{pages,components,services,models}
```

**Checklist:**
- ✅ Carpetas creadas
- ✅ Nombres en kebab-case
- ✅ Estructura coincide con diseño

---

### **Fase 3: Crear Modelos TypeScript** (20 min)

**Archivo:** `src/app/<feature>/models/<dominio>.ts`

```typescript
// Importar enums, interfaces necesarias
export enum EstadoPago {
  PENDIENTE = 'pendiente',
  COMPLETADO = 'completado',
  RECHAZADO = 'rechazado',
  CANCELADO = 'cancelado'
}

export interface Payment {
  id: string;
  atencionId: string;
  montoBase: number;
  descuentos: Descuento[];
  montoFinal: number;
  metodoPago: MetodoPago;
  estado: EstadoPago;
  creadoEn: Date;
}

export interface CreatePaymentRequest {
  atencion_id: string;
  monto_base: number;
  monto_final: number;
  metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia';
  descuentos: Array<{ codigo: string; valor: number }>;
}

export interface PaymentResponse {
  success: boolean;
  data?: Payment;
  error?: { code: string; message: string };
}
```

**Validación:**
- ✅ Tipos sin `any`
- ✅ Interfases documentadas (si es complejo)
- ✅ Enums si hay valores fijos
- ✅ Coinc ide con diseño

---

### **Fase 4: Crear Servicios HTTP** (30 min)

**Archivo:** `src/app/<feature>/services/<dominio>.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { 
  CreatePaymentRequest, 
  PaymentResponse, 
  Payment 
} from '../models/payment';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private baseUrl = '/api/v1/payments';

  constructor(private http: HttpClient) {}

  /**
   * Crear pago nuevo
   * @param request Datos del pago
   * @returns Observable del pago creado
   */
  createPayment(request: CreatePaymentRequest): Observable<Payment> {
    return this.http.post<PaymentResponse>(this.baseUrl, request).pipe(
      map(response => {
        if (!response.success) {
          throw new Error(response.error?.message || 'Error desconocido');
        }
        return response.data!;
      }),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Validar descuento
   * @param codigo Código del descuento
   * @param montoBase Monto base
   * @returns Observable con resultado validación
   */
  validateDiscount(codigo: string, montoBase: number): Observable<{
    valido: boolean;
    descuento: number;
    mensaje?: string;
  }> {
    return this.http.get<any>(`${this.baseUrl}/validate-discount`, {
      params: { codigo, monto_base: montoBase.toString() }
    }).pipe(
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Obtener pago por ID
   * @param paymentId ID del pago
   * @returns Observable del pago
   */
  getPayment(paymentId: string): Observable<Payment> {
    return this.http.get<PaymentResponse>(`${this.baseUrl}/${paymentId}`)
      .pipe(
        map(response => {
          if (!response.success) {
            throw new Error(response.error?.message || 'Pago no encontrado');
          }
          return response.data!;
        }),
        catchError(error => this.handleError(error))
      );
  }

  private handleError(error: any): Observable<never> {
    console.error('Error en PaymentService:', error);
    return throwError(() => ({
      code: error?.error?.code || 'UNKNOWN_ERROR',
      message: error?.error?.message || 'Error en la operación'
    }));
  }
}
```

**Validación:**
- ✅ Interfases tipadas (sin `any`)
- ✅ Métodos coinciden con diseño
- ✅ Manejo de errores robusto
- ✅ Documentación JSDoc

---

### **Fase 5: Crear Componentes** (45 min)

Implementar cada componente del diseño. Ejemplo:

**Archivo:** `src/app/payments/pages/payment.page.ts`

```typescript
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { Attention } from '@shared/models/attention';
import { PaymentService } from '../services/payment.service';

@Component({
  selector: 'app-payment-page',
  templateUrl: './payment.page.html',
  styleUrls: ['./payment.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PaymentPage implements OnInit {
  attention$!: Observable<Attention>;
  loading$ = new BehaviorSubject(false);

  constructor(
    private route: ActivatedRoute,
    private paymentService: PaymentService,
    private attentionService: AttentionService
  ) {}

  ngOnInit(): void {
    const atencionId = this.route.snapshot.paramMap.get('id');
    if (atencionId) {
      this.attention$ = this.attentionService.getAttention(atencionId);
    }
  }

  onPaymentSuccess(payment: Payment): void {
    // Manejar éxito del pago
    console.log('Pago completado:', payment);
  }
}
```

**Template:** `src/app/payments/pages/payment.page.html`

```html
<div *ngIf="attention$ | async as attention" class="payment-container">
  <mat-card>
    <mat-card-title>Pago de Atención</mat-card-title>
    
    <app-payment-form 
      [attention]="attention"
      (paymentSuccess)="onPaymentSuccess($event)"
      [loading]="loading$ | async">
    </app-payment-form>
  </mat-card>
</div>
```

**Validación:**
- ✅ OnPush Change Detection
- ✅ Async pipe con observables
- ✅ Inputs/Outputs como en diseño
- ✅ Manejo de errores

---

### **Fase 6: Crear Tests** (30 min)

**Archivo:** `src/app/payments/components/payment-form.component.spec.ts`

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PaymentFormComponent } from './payment-form.component';
import { PaymentService } from '../services/payment.service';
import { of, throwError } from 'rxjs';

describe('PaymentFormComponent', () => {
  let component: PaymentFormComponent;
  let fixture: ComponentFixture<PaymentFormComponent>;
  let paymentService: jasmine.SpyObj<PaymentService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('PaymentService', [
      'createPayment',
      'validateDiscount'
    ]);

    await TestBed.configureTestingModule({
      declarations: [PaymentFormComponent],
      imports: [ReactiveFormsModule, HttpClientTestingModule],
      providers: [{ provide: PaymentService, useValue: spy }]
    }).compileComponents();

    paymentService = TestBed.inject(PaymentService) as jasmine.SpyObj<PaymentService>;
    fixture = TestBed.createComponent(PaymentFormComponent);
    component = fixture.componentInstance;
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe validar descuento al escribir código', (done) => {
    paymentService.validateDiscount.and.returnValue(of({
      valido: true,
      descuento: 100
    }));

    component.form.get('descuentoCodigo')?.setValue('DESC10');

    // Esperar a que se ejecute la validación
    setTimeout(() => {
      expect(paymentService.validateDiscount).toHaveBeenCalledWith('DESC10', jasmine.any(Number));
      done();
    }, 300);
  });

  it('debe llamar createPayment al enviar formulario', (done) => {
    paymentService.createPayment.and.returnValue(of({
      id: '123',
      estado: 'completado'
    } as any));

    component.form.patchValue({
      montoBase: 1000,
      metodoPago: 'efectivo'
    });

    component.submitForm();

    setTimeout(() => {
      expect(paymentService.createPayment).toHaveBeenCalled();
      done();
    }, 100);
  });

  it('debe mostrar error si createPayment falla', (done) => {
    paymentService.createPayment.and.returnValue(
      throwError(() => ({ code: 'INVALID_AMOUNT', message: 'Monto inválido' }))
    );

    component.form.patchValue({
      montoBase: -100 // Monto negativo (inválido)
    });

    component.submitForm();

    setTimeout(() => {
      expect(component.error).toBeTruthy();
      done();
    }, 100);
  });
});
```

**Validación:**
- ✅ Mocks de dependencias
- ✅ Tests de renderizado
- ✅ Tests de lógica
- ✅ Tests de errores
- ✅ Cobertura ≥80%

---

### **Fase 7: Validar Localmente** (15 min)

```bash
# 1. Linting
npm run lint
# Si hay errores, corregir

# 2. Build
npm run build
# Debe compilar sin errores

# 3. Tests
npm run test
# Debe pasar todos los tests con cobertura ≥80%

# 4. Verificar cambios
git status
git diff
```

**Validación:**
- ✅ `npm run lint` sin errores
- ✅ `npm run build` sin errores
- ✅ `npm run test` con cobertura ≥80%
- ✅ Código compila

---

### **Fase 8: Crear PR** (10 min)

```bash
# 1. Commit cambios
git add .
git commit -m "feat: implement payment form component

- Created PaymentFormComponent with Reactive Forms
- Implemented PaymentService with HTTP methods
- Added validation and error handling
- Written tests with 85% coverage
- Validated against OpenAPI spec

Closes #<issue-number>"

# 2. Push rama
git push origin feat/<id>-<titulo>

# 3. Crear PR en GitHub
# Título: Implement payment form component
# Descripción: (ver template abajo)
# Asignar: Revisor
```

**Template PR Description:**

```markdown
## 📝 Descripción

Implementación del formulario de pagos según diseño técnico.

## 🎯 Cambios

- [ ] Componentes creados: PaymentForm, PaymentSummary, DiscountSelector
- [ ] Servicios: PaymentService con métodos HTTP
- [ ] Tipos: PaymentRequest, PaymentResponse, Payment
- [ ] Tests: 85% cobertura
- [ ] Documentación: Incluida en archivos

## ✅ Validaciones

- [x] `npm run lint` ✓
- [x] `npm run build` ✓
- [x] `npm run test` ✓ (85% coverage)
- [x] OpenAPI spec validado ✓

## 📦 Archivos modificados

- `src/app/payments/pages/payment.page.ts` - Página contenedora
- `src/app/payments/components/payment-form.component.ts` - Componente principal
- `src/app/payments/services/payment.service.ts` - Servicio HTTP
- `src/app/payments/models/payment.ts` - Tipos TypeScript
- `src/app/payments/**/*.spec.ts` - Tests

## 🔗 Referencia

- Documento de Diseño: `docs/disenos-tecnicos/frontend/pago-001-payment-form.md`
- OpenAPI Spec: `docs/contratos-api/schemas/pagos.openapi.yaml`
- Issue: #<número>
```

**Validación:**
- ✅ PR creado con descripción completa
- ✅ Cambios listos para revisar
- ✅ Referencia a documento de diseño
- ✅ Validaciones locales pasadas

---

## ✅ Criterios de Éxito

**Debe cumplir TODOS estos criterios:**

- [ ] Código compila sin errores
- [ ] `npm run lint` sin errores
- [ ] `npm run build` sin errores
- [ ] `npm run test` con cobertura ≥80%
- [ ] Componentes implementados según diseño
- [ ] Servicios HTTP según especificación
- [ ] Tipos TypeScript sin `any`
- [ ] Tests unitarios para componentes y servicios
- [ ] Manejo de errores implementado
- [ ] Reactive Forms con validación
- [ ] OnPush Change Detection usado
- [ ] Async pipe en templates
- [ ] Documentación JSDoc en métodos públicos
- [ ] PR abierto con descripción completa
- [ ] Referencia a OpenAPI spec

---

## 🚀 Próximo Agente

Cuando termines:

1. ✅ Código compilado y testeado localmente
2. ✅ PR abierto en GitHub
3. ✅ Esperar revisión del **Revisor**

El Revisor:
- Validará coherencia con Backend (OpenAPI spec)
- Revisará calidad de código
- Aprobará o pedirá cambios

---

## 📚 Referencia Rápida

| Necesidad | Ubicación |
|-----------|-----------|
| Diseño técnico | `docs/disenos-tecnicos/frontend/<id>.md` |
| OpenAPI spec | `docs/contratos-api/schemas/<dominio>.openapi.yaml` |
| Convenciones | `.github/copilot-instructions.md` |
| Glosario de dominio | `docs/dominio/glosario.md` |
| Componentes similares | `src/app/<otro-feature>/components/` |
| Servicios similares | `src/app/<otro-feature>/services/` |

---

## 💡 Tips Importantes

1. **Reactive Forms:** Siempre usa FormBuilder, nunca FormControl directo
2. **Tipado:** TypeScript stricto, `noImplicitAny: true`, sin `any`
3. **Observables:** Usa `async` pipe en templates, unsubscribe en ngOnDestroy
4. **Tests:** Vitest + Testing Library, busca testing-library/angular
5. **Performance:** OnPush Change Detection por defecto
6. **Errores:** Manejo centralizado en service + componente
7. **Documentación:** JSDoc para métodos públicos
8. **Commits:** Frecuentes y pequeños (atomic commits)

---

**¿Listo para implementar? Comienza con Fase 1: Preparar Rama** 🚀
