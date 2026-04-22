import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';

const SKIP_AUTH_PATHS = [
  '/auth/login/',
  '/auth/register/',
  '/auth/refresh/',
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getAccess();

  const shouldSkip = SKIP_AUTH_PATHS.some((path) => req.url.includes(path));
  if (!token || shouldSkip) {
    return next(req);
  }

  const cloned = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });
  return next(cloned);
};
