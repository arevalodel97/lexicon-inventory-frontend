import { Routes } from '@angular/router';
import { AuthGuard, PublicOnlyGuard, PermissionGuard } from 'auth';
import { AppLayoutComponent } from './layout/app-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        canActivate: [PermissionGuard.forDashboard()],
        loadComponent: () => import('./pages/dashboard/dashboard-page.component').then((m) => m.DashboardPageComponent),
      },
      {
        path: 'categories',
        canActivate: [PermissionGuard.withPermission('CATEGORY_READ')],
        loadComponent: () => import('./pages/categories/categories-page.component').then((m) => m.CategoriesPageComponent),
      },
      {
        path: 'products',
        canActivate: [PermissionGuard.withPermission('PRODUCT_READ')],
        loadComponent: () => import('./pages/products/products-page.component').then((m) => m.ProductsPageComponent),
      },
      {
        path: 'products/:id',
        canActivate: [PermissionGuard.withPermission('PRODUCT_READ')],
        loadComponent: () => import('./pages/products/product-detail/product-detail-page.component').then((m) => m.ProductDetailPageComponent),
      },
      {
        path: 'inventory',
        canActivate: [PermissionGuard.withPermission('INVENTORY_READ')],
        loadComponent: () => import('./pages/inventory/inventory-page.component').then((m) => m.InventoryPageComponent),
      },
      {
        path: 'inventory/:id',
        canActivate: [PermissionGuard.withPermission('INVENTORY_READ')],
        loadComponent: () => import('./pages/inventory/inventory-detail/inventory-detail-page.component').then((m) => m.InventoryDetailPageComponent),
      },
      {
        path: 'users',
        canActivate: [PermissionGuard.withPermission('USER_READ')],
        loadComponent: () => import('./pages/users/users-page.component').then((m) => m.UsersPageComponent),
      },
      {
        path: 'roles',
        canActivate: [PermissionGuard.withPermission('ROLE_READ')],
        loadComponent: () => import('./pages/roles/roles-page.component').then((m) => m.RolesPageComponent),
      },
      {
        path: 'permissions',
        canActivate: [PermissionGuard.withPermission('PERMISSION_READ')],
        loadComponent: () => import('./pages/permissions/permissions-page.component').then((m) => m.PermissionsPageComponent),
      },
    ],
  },
  {
    path: 'auth',
    canActivate: [PublicOnlyGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./pages/auth/login/login-page.component').then((m) => m.LoginPageComponent),
      },
      {
        path: 'register',
        loadComponent: () => import('./pages/auth/register/register-page.component').then((m) => m.RegisterPageComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
