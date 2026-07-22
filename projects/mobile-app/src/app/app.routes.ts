import { Routes } from '@angular/router';
import { AuthGuard, PublicOnlyGuard, PermissionGuard } from 'auth';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [PublicOnlyGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./pages/auth/login-page.component').then((m) => m.LoginPageComponent),
      },
    ],
  },
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },
      {
        path: 'home',
        loadComponent: () => import('./pages/home/home-page.component').then((m) => m.HomePageComponent),
      },
      {
        path: 'barcode',
        loadComponent: () => import('./pages/barcode/barcode-lookup-page.component').then((m) => m.BarcodeLookupPageComponent),
      },
      {
        path: 'movement/new',
        canActivate: [PermissionGuard.withPermission('INVENTORY_CREATE')],
        loadComponent: () => import('./pages/inventory/movement-form-page.component').then((m) => m.MovementFormPageComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
