import { Injectable } from '@angular/core';

export interface GeneratedKeyPair {
  publicKey: string; // JWK JSON string — private key never leaves the browser
  fingerprint: string; // SHA-256 of the public key, hex-encoded, colon-separated
}

@Injectable({ providedIn: 'root' })
export class CryptoService {
  async generateKeyPair(): Promise<GeneratedKeyPair> {
    // extractable: false — private key cannot be exported by any code in this context.
    // WebCrypto allows public key export regardless of this flag (spec §22.4).
    const keyPair = await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      false,
      ['deriveKey'],
    );

    const publicKeyJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
    const publicKeyStr = JSON.stringify(publicKeyJwk);

    const fingerprint = await this.computeFingerprint(publicKeyStr);

    return { publicKey: publicKeyStr, fingerprint };
  }

  async computeFingerprint(publicKeyStr: string): Promise<string> {
    const encoded = new TextEncoder().encode(publicKeyStr);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    // First 8 bytes as "ab:cd:ef:..." — enough to uniquely identify a key visually
    return hashArray
      .slice(0, 8)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(':');
  }
}
