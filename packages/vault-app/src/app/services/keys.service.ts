import { Injectable, inject, signal, computed } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import type { KeyRecord, SupportedAlgorithm } from "../models/key.model";
import type { AuditRecord } from "../models/audit.model";
import { CryptoService } from "./crypto.service";

const API_URL = process.env['API_URL'] ?? "http://localhost:4000";

@Injectable({ providedIn: "root" })
export class KeysService {
  private readonly http = inject(HttpClient);
  private readonly cryptoService = inject(CryptoService);

  // State — all derived views are computed() so the template reacts automatically
  private readonly _keys = signal<KeyRecord[]>([]);
  private readonly _auditLog = signal<AuditRecord[]>([]);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _isGenerating = signal(false);

  readonly keys = this._keys.asReadonly();
  readonly auditLog = this._auditLog.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly isGenerating = this._isGenerating.asReadonly();
  readonly keyCount = computed(() => this._keys().length);

  async loadKeys(): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);
    try {
      const keys = await firstValueFrom(
        this.http.get<KeyRecord[]>(`${API_URL}/api/keys`),
      );
      this._keys.set(keys);
    } catch {
      this._error.set(
        "Failed to load keys. Check your connection and try again.",
      );
    } finally {
      this._isLoading.set(false);
    }
  }

  async generateKey(
    name: string,
    algorithm: SupportedAlgorithm,
  ): Promise<void> {
    this._isGenerating.set(true);
    this._error.set(null);
    try {
      const { publicKey, fingerprint } =
        await this.cryptoService.generateKeyPair();

      const newKey = await firstValueFrom(
        this.http.post<KeyRecord>(`${API_URL}/api/keys`, {
          name,
          algorithm,
          publicKey,
          fingerprint,
        }),
      );

      this._keys.update((keys) => [...keys, newKey]);
    } catch {
      this._error.set("Failed to generate key. Please try again.");
    } finally {
      this._isGenerating.set(false);
    }
  }

  async deleteKey(id: string): Promise<void> {
    this._error.set(null);
    try {
      await firstValueFrom(this.http.delete(`${API_URL}/api/keys/${id}`));
      this._keys.update((keys) => keys.filter((k) => k.id !== id));
    } catch {
      this._error.set("Failed to delete key. Please try again.");
    }
  }

  async loadAuditLog(): Promise<void> {
    try {
      const log = await firstValueFrom(
        this.http.get<AuditRecord[]>(`${API_URL}/api/audit`),
      );
      // Sort descending by timestamp regardless of backend order (API-6 defensive guard)
      const sorted = [...log].sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      );
      this._auditLog.set(sorted);
    } catch {
      // Audit log failure is non-critical — silently ignore to not block the main UI
    }
  }
}
