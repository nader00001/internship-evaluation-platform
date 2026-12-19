import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

const TOKEN_KEY = 'token';

@Injectable({
  providedIn: 'root'
})
export class AdminserviceService {
  apiUrl = 'http://localhost:3000/admin';

  constructor(private _http: HttpClient) {}

  /** The password is checked on the server; only a JWT comes back. */
  login(adress: string, mdps: string): Observable<{ message: string; token: string }> {
    return this._http
      .post<{ message: string; token: string }>(`${this.apiUrl}/login`, { adress, mdps })
      .pipe(tap((res) => localStorage.setItem(TOKEN_KEY, res.token)));
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  islogin(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    try {
      // Reject expired tokens client-side too (the API is the real gatekeeper).
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
  }
}
