import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';
import { AdminserviceService } from './adminservice.service';

/** Sends the admin JWT with every request and returns to the login page when it is rejected. */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AdminserviceService, private router: Router) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.auth.getToken();
    const request = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 && token) {
          this.auth.logout();
          this.router.navigate(['admin']);
        }
        return throwError(() => error);
      })
    );
  }
}
