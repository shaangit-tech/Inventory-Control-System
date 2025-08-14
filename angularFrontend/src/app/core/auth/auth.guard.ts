import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const requiredRole = route.data?.['role'];

  if(!authService.isLoggedIn()) {
    debugger;
    router.navigate(['/auth/login']);
    return false;
  }

  if(requiredRole && authService.getUserRole() !== requiredRole) {
    router.navigate(['/unauthorized']);
    return false;
  }

  return true;

};
