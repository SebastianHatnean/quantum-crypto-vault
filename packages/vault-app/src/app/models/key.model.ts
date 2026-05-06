// SupportedAlgorithm must stay a subset of ALLOWED_ALGORITHMS in backend/src/config/algorithms.ts.
// Update both when changing the algorithm list.
export type SupportedAlgorithm = 'ECDH' | 'ECDSA' | 'RSA-OAEP' | 'AES-GCM';

export const SUPPORTED_ALGORITHMS: SupportedAlgorithm[] = [
  'ECDH',
  'ECDSA',
  'RSA-OAEP',
  'AES-GCM',
];

// publicKey is intentionally absent — the backend strips it from GET/POST responses.
// The JWK is stored server-side only; the browser that generated it already has it.
export interface KeyRecord {
  id: string;
  name: string;
  algorithm: string;
  createdAt: string;
  fingerprint: string;
}
