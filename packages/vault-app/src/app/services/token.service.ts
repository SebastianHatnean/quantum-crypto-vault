import { Injectable, inject, signal } from "@angular/core";
import { HttpBackend, HttpClient } from "@angular/common/http";
import { Observable, tap, map, shareReplay, finalize } from "rxjs";

const API_URL = process.env['API_URL'] ?? "http://localhost:4000";

@Injectable({ providedIn: "root" })
export class TokenService {
  // HttpBackend bypasses all interceptors — critical to avoid an infinite 401 loop
  // when the interceptor itself needs to call /api/auth/refresh.
  private readonly http = new HttpClient(inject(HttpBackend));

  private readonly _token = signal<string | null>(null);

  // Shared observable so concurrent 401 errors share one refresh call instead of N
  private refreshInProgress$: Observable<string> | null = null;

  getToken(): string | null {
    return this._token();
  }

  setToken(token: string): void {
    this._token.set(token);
  }

  clearToken(): void {
    this._token.set(null);
  }

  refresh(): Observable<string> {
    if (this.refreshInProgress$) {
      return this.refreshInProgress$;
    }

    this.refreshInProgress$ = this.http
      .post<{ accessToken: string }>(
        `${API_URL}/api/auth/refresh`,
        {},
        { withCredentials: true }, // sends the HttpOnly refresh cookie automatically
      )
      .pipe(
        tap((res) => {
          this._token.set(res.accessToken);
          // Notify the shell host so its Zustand authStore stays in sync with our rotated token.
          window.dispatchEvent(
            new CustomEvent("quantum-crypto-vault:token-refreshed", {
              detail: { accessToken: res.accessToken },
            }),
          );
        }),
        map((res) => res.accessToken),
        finalize(() => {
          this.refreshInProgress$ = null;
        }),
        // refCount: true tears down the ReplaySubject when all subscribers unsubscribe,
        // so the last token value is not retained in memory beyond its consumers (S-6 fix).
        shareReplay({ bufferSize: 1, refCount: true }),
      );

    return this.refreshInProgress$;
  }
}
