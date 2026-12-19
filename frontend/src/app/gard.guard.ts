import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AdminserviceService } from './adminservice.service';

/** Only an authenticated administrator can open the protected pages. */
@Injectable({
  providedIn: 'root'
})
export class GardGuard implements CanActivate {
  constructor(private auth: AdminserviceService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    return this.auth.islogin() ? true : this.router.parseUrl('/admin');
  }
}
