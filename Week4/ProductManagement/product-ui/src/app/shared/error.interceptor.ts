import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from './toast.service';

export const errorInterceptor: HttpInterceptorFn =
  (req, next) => {

    const toast = inject(ToastService);

    return next(req).pipe(
      catchError(error => {

        let message = 'Something went wrong. Please try again.';

        switch (error.status) {

          case 0:
            message = 'Unable to connect to the server.';
            break;

          case 400:
            message = 'Please check the entered information.';
            break;

          case 401:
            message = 'Your session has expired. Please log in again.';
            break;

          case 403:
            message = 'You do not have permission to perform this action.';
            break;

          case 404:
            message = 'The requested resource was not found.';
            break;

          case 500:
            message = 'Server error. Please try again later.';
            break;
        }

        toast.showError(message);

        return throwError(() => error);
      })
    );
  };