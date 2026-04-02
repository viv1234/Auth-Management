import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // localStorage only exists in browser — redirect to login during SSR/prerendering
  if (!isPlatformBrowser(platformId)) {
    router.navigate(['/auth/login']);
    return false;
  }

  const token = localStorage.getItem('token');

  if (token) {
    return true;
  } else {
    router.navigate(['/auth/login']);
    return false;
  }
};