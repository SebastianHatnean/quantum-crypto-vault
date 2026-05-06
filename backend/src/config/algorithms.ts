// Canonical list of algorithms accepted by POST /api/keys.
// vault-app's SupportedAlgorithm type must stay a subset of this.
export const ALLOWED_ALGORITHMS = ["ECDH", "ECDSA", "RSA-OAEP", "AES-GCM"] as const;
export type AllowedAlgorithm = (typeof ALLOWED_ALGORITHMS)[number];
