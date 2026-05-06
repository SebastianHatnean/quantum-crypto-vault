import { createSign, createVerify, generateKeyPairSync } from "node:crypto";

// Contract used by all cryptographic providers to keep consumers algorithm-agnostic.
export interface CryptoProvider {
  sign(data: Buffer): Promise<Buffer>;
  verify(data: Buffer, sig: Buffer): Promise<boolean>;
}

// Current default provider using Node.js built-in crypto with ECDSA (P-256).
class EcdsaProvider implements CryptoProvider {
  // Generates an in-memory key pair once at startup for signing and verification.
  private readonly keyPair = generateKeyPairSync("ec", { namedCurve: "prime256v1" });

  async sign(data: Buffer): Promise<Buffer> {
    // Uses SHA-256 digest with ECDSA private key to produce a DER signature.
    const signer = createSign("SHA256");
    signer.update(data);
    signer.end();
    return signer.sign(this.keyPair.privateKey);
  }

  async verify(data: Buffer, sig: Buffer): Promise<boolean> {
    // Verifies the provided signature against the payload using the public key.
    const verifier = createVerify("SHA256");
    verifier.update(data);
    verifier.end();
    return verifier.verify(this.keyPair.publicKey, sig);
  }
}

// Future provider placeholder for post-quantum cryptography integration.
class DilithiumProvider implements CryptoProvider {
  async sign(_data: Buffer): Promise<Buffer> {
    throw new Error("PQC not implemented");
  }

  async verify(_data: Buffer, _sig: Buffer): Promise<boolean> {
    throw new Error("PQC not implemented");
  }
}

// Selects implementation via environment variable to demonstrate crypto-agility.
export const cryptoProvider: CryptoProvider =
  process.env.CRYPTO_ALGO === "pqc" ? new DilithiumProvider() : new EcdsaProvider();