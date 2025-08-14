import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../../environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  //private apiUrl = 'https://localhost:7202/api/Auth/';
  private apiUrl = `${environment.apiUrl}/Auth/`;

  constructor(private http: HttpClient) { }

  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}register`, data);
  }

  login(data: any): Observable<any> {
    debugger;
    return this.http.post(`${this.apiUrl}login`, data);
  }

  saveToken(token: string) {
    localStorage.setItem('jwt-token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('jwt-token');
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const decoded: any = jwtDecode(token);
    const exp = decoded.exp;
    const now = Math.floor(Date.now() / 1000);
    return exp > now;
  }

  getUsername(): string {
    const token = localStorage.getItem('jwt-token');
    if (!token) return '';

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const raw =
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
        payload['unique_name'] ||
        payload['name'] ||
        payload['sub'] ||
        '';
      return this.formatName(raw);
    } catch {
      return '';
    }
  }

  private formatName(name: string): string {
    if (!name) return '';
    const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
    return capitalized.length > 15 ? capitalized.slice(0, 12) + '…' : capitalized;
  }

  getUserRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    const decoded: any = jwtDecode(token);

    return decoded['role'] || decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || null;
    //return decoded['role']; // depending on how your backend sets the role claim
  };

  // Check if token is expired
  private isTokenExpired(token: string): boolean {
    try {
      const decoded: any = jwtDecode(token);
      const exp = decoded.exp;
      const now = Math.floor(Date.now() / 1000);
      return exp < now;
    } catch (e) {
      return true;
    }
  }

  logout() {
    localStorage.removeItem('jwt-token');
  }
}
