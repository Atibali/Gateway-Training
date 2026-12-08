import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'products'
  },
  {
    path: 'products',
    loadChildren: () =>
      import('./features/products/products.routes').then((routes) => routes.PRODUCTS_ROUTES)
  },
  {
    path: 'reports',
    loadChildren: () =>
      import('./features/reports/reports.routes').then((routes) => routes.REPORTS_ROUTES)
  }
];
