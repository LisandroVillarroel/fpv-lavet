import { Routes } from '@angular/router';

import { authGuard } from '@core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },

  {
    path: '',
    loadComponent: () => import('@core/layout/estructura/principal/principal'),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('@features/dashboard/dashboard'),
      },
      {
        path: 'administracion/empresas',
        loadComponent: () => import('@features/administracion/empresas/empresas-list'),
      },
      {
        path: 'administracion/usuarios',
        loadComponent: () => import('@features/administracion/usuarios/usuarios-list'),
      },
      {
        path: 'administracion/menus',
        loadComponent: () => import('@features/administracion/menu/menu-list'),
      },
      {
        path: 'mantenedores/usuarios',
        loadComponent: () => import('@features/mantenedores/usuarios/usuarios-list'),
      },

      {
        path: 'mantenedores/categoria',
        loadComponent: () => import('@features/mantenedores/categorias/categorias-list'),
      },
      {
        path: 'mantenedores/examen',
        loadComponent: () => import('@features/mantenedores/examenes/examenes-list'),
      },
      {
        path: 'mantenedores/procedimiento',
        loadComponent: () => import('@features/mantenedores/procedimientos/procedimientos-list'),
      },
      {
        path: 'mantenedores/medicamento',
        loadComponent: () => import('@features/mantenedores/medicamentos/medicamentos-list'),
      },
      {
        path: 'mantenedores/cargo-adicional',
        loadComponent: () =>
          import('@features/mantenedores/cargos-adicionales/cargos-adicionales-list'),
      },
      {
        path: 'mantenedores/vacunas',
        loadComponent: () => import('@features/mantenedores/vacunas/vacunas-list'),
      },
      {
        path: 'mantenedores/esquema-vacunas',
        loadComponent: () => import('@features/mantenedores/esquema-vacunas/esquema-vacunas-list'),
      },
      {
        path: 'mantenedores/tipo-atencion',
        loadComponent: () => import('@features/mantenedores/tipos-atencion/tipos-atencion-list'),
      },
      {
        path: 'mantenedores/tipoveterinarios',
        loadComponent: () =>
          import('@features/mantenedores/tipoveterinarios/tipo-veterinarios-list'),
      },
      {
        path: 'mantenedores/especie',
        loadComponent: () => import('@features/mantenedores/especies/especies-list'),
      },
      {
        path: 'mantenedores/raza',
        loadComponent: () => import('@features/mantenedores/raza/razas-list'),
      },
      {
        path: 'mantenedores/catalogo-clinico',
        loadComponent: () =>
          import('@features/mantenedores/catalogo-clinico/catalogo-clinico-list'),
      },
      {
        path: 'mantenedores/categoria-inventario',
        loadComponent: () =>
          import('@features/mantenedores/categoria-inventario/categoria-inventario-list'),
      },
      {
        path: 'mantenedores/tipos-catalogo-clinico',
        loadComponent: () =>
          import('@features/mantenedores/tipos-catalogo-clinico/tipo-catalogo-clinico-list'),
      },
      {
        path: 'mantenedores/tipo-veterinario',
        loadComponent: () =>
          import('@features/mantenedores/tipoveterinarios/tipo-veterinarios-list'),
      },
      {
        path: 'fichas',
        loadComponent: () => import('@features/veterinaria/fichas/fichas-list'),
      },
      {
        path: 'veterinaria/fichas',
        loadComponent: () => import('@features/veterinaria/fichas/fichas-list'),
      },
      {
        path: 'veterinaria/atenciones',
        loadComponent: () => import('@features/veterinaria/atenciones/atenciones-list'),
      },
      {
        path: 'veterinaria/tutor',
        loadComponent: () => import('@features/veterinaria/tutores/tutores-list'),
      },
      {
        path: 'veterinaria/hospitalizaciones',
        loadComponent: () => import('@features/veterinaria/hospitalizacion/hospitalizacion-list'),
      },
      {
        path: 'veterinaria/inventario',
        loadComponent: () => import('@features/veterinaria/inventario/inventario-list'),
      },
      {
        path: 'veterinaria/pagos',
        loadComponent: () => import('@features/veterinaria/pagos-atencion/pagos-atencion-list'),
      },
      {
        path: 'veterinaria/vacunas-proximas',
        loadComponent: () => import('@features/veterinaria/vacunas/vacunas-proximas-list'),
      },
      {
        path: 'datoPersonal/datosPersonales',
        loadComponent: () =>
          import('@features/dato-personal/modifica-datos-personales/modifica-datos-personales').then(
            (m) => m.ModificaDatosPersonales,
          ),
      },
      {
        path: 'datoPersonal/datosEmpresa',
        loadComponent: () =>
          import('@features/dato-personal/datos-empresa/datos-empresa').then(
            (m) => m.DatosEmpresa,
          ),
      },
      {
        path: 'datoPersonal/cambioContrasena',
        loadComponent: () =>
          import('@features/dato-personal/cambio-contrasena/cambio-contrasena').then(
            (m) => m.CambioContrasena,
          ),
      },
    ],
  },

  /*{
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  */
  {
    path: 'sin-acceso',
    loadComponent: () =>
      import('@features/access/access-denied/access-denied').then((m) => m.AccessDenied),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
