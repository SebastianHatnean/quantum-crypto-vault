import { TestBed } from '@angular/core/testing';
import { CryptoService } from '../services/crypto.service';

// Minimal SubtleCrypto mock — only what generateKeyPair uses.
// Using distinct marker properties so Jest's deep-equal can tell them apart.
const mockPublicKey = { _role: 'public' } as unknown as CryptoKey;
const mockPrivateKey = { _role: 'private' } as unknown as CryptoKey;
const mockJwk: JsonWebKey = { kty: 'EC', crv: 'P-256', x: 'test-x', y: 'test-y' };

const mockSubtle = {
  generateKey: jest.fn().mockResolvedValue({ publicKey: mockPublicKey, privateKey: mockPrivateKey }),
  exportKey: jest.fn().mockResolvedValue(mockJwk),
  digest: jest.fn().mockResolvedValue(new Uint8Array([0xab, 0xcd, 0xef, 0x01, 0x23, 0x45, 0x67, 0x89]).buffer),
};

Object.defineProperty(global, 'crypto', {
  value: { subtle: mockSubtle },
  writable: true,
});

describe('CryptoService', () => {
  let service: CryptoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CryptoService);
    jest.clearAllMocks();
    // Reset digest mock to return consistent bytes
    mockSubtle.digest.mockResolvedValue(
      new Uint8Array([0xab, 0xcd, 0xef, 0x01, 0x23, 0x45, 0x67, 0x89]).buffer,
    );
  });

  it('should generate a key pair and return publicKey + fingerprint', async () => {
    const result = await service.generateKeyPair();

    expect(result.publicKey).toBe(JSON.stringify(mockJwk));
    expect(result.fingerprint).toBeTruthy();
    // Fingerprint is 8 hex bytes joined by colons
    expect(result.fingerprint).toMatch(/^[0-9a-f]{2}(:[0-9a-f]{2}){7}$/);
  });

  it('should never expose the private key', async () => {
    const result = await service.generateKeyPair();

    // exportKey must only be called with the public key
    expect(mockSubtle.exportKey).toHaveBeenCalledWith('jwk', mockPublicKey);
    expect(mockSubtle.exportKey).not.toHaveBeenCalledWith('jwk', mockPrivateKey);
    expect(result.publicKey).not.toContain('privateKey');
  });

  it('should compute a stable fingerprint for the same input', async () => {
    const fingerprint1 = await service.computeFingerprint('{"kty":"EC"}');
    const fingerprint2 = await service.computeFingerprint('{"kty":"EC"}');

    expect(fingerprint1).toBe(fingerprint2);
  });
});
