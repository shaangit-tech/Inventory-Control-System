import { Routes } from '@angular/router';
import { UnathorizedComponent } from './features/auth/unauthorized/unauthorized.component';

export const routes: Routes = [
    { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
    {
        path: 'auth',
        loadChildren: () =>
            import('./features/auth/auth.routes').then(m => m.authRoutes)
    },
    {
        path: 'inventory',
        loadChildren: () =>
            import('./features/inventory/inventory.routes').then(m => m.inventoryRoutes)
    },

    {
        path: 'dashboard',
        loadChildren: () =>
            import('./features/dashboard/dashboard.routes').then(m => m.dashboardRoutes)
    },

    {
        path: 'categories',
        loadChildren: () =>
            import('./features/categories/category.routes').then(m => m.categoryRoutes)
    },

    { path: 'unauthorized', component: UnathorizedComponent },

    { path: '**', redirectTo: 'auth/login' } // fallback
];
