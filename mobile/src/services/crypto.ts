import * as Crypto from "expo-crypto";
import forge from "node-forge";
import type { MeshPacket, PaymentInstruction } from "../types";

function randomBytes(length: number) {
  const bytes = Crypto.getRandomBytes(length);
  return Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
}

function uuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const value = Crypto.getRandomBytes(1)[0] % 16;
    const nibble = char === "x" ? value : (value & 0x3) | 0x8;
    return nibble.toString(16);
  });
}

export async function sha256Hex(input: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, input);
}

export async function createPaymentInstruction(
  senderVpa: string,
  receiverVpa: string,
  amount: string,
  pin: string
): Promise<PaymentInstruction> {
  return {
    senderVpa,
    receiverVpa,
    amount,
    pinHash: await sha256Hex(pin),
    nonce: uuid(),
    signedAt: Date.now()
  };
}

export function encryptInstruction(
  instruction: PaymentInstruction,
  serverPublicKeyBase64: string
): string {
  const plaintext = JSON.stringify(instruction);
  const aesKey = randomBytes(32);
  const iv = randomBytes(12);

  const aes = forge.cipher.createCipher("AES-GCM", aesKey);
  aes.start({ iv, tagLength: 128 });
  aes.update(forge.util.createBuffer(plaintext, "utf8"));
  const ok = aes.finish();
  if (!ok) throw new Error("AES-GCM encryption failed");

  const publicKeyDer = forge.util.decode64(serverPublicKeyBase64);
  const publicKeyAsn1 = forge.asn1.fromDer(publicKeyDer);
  const publicKey = forge.pki.publicKeyFromAsn1(publicKeyAsn1);
  const encryptedAesKey = publicKey.encrypt(aesKey, "RSA-OAEP", {
    md: forge.md.sha256.create(),
    mgf1: { md: forge.md.sha256.create() }
  });

  const aesCiphertextWithTag = aes.output.getBytes() + aes.mode.tag.getBytes();
  return forge.util.encode64(encryptedAesKey + iv + aesCiphertextWithTag);
}

export async function createEncryptedPacket(
  senderVpa: string,
  receiverVpa: string,
  amount: string,
  pin: string,
  serverPublicKeyBase64: string,
  ttl = 5
): Promise<MeshPacket> {
  const instruction = await createPaymentInstruction(senderVpa, receiverVpa, amount, pin);
  return {
    packetId: uuid(),
    ttl,
    createdAt: Date.now(),
    ciphertext: encryptInstruction(instruction, serverPublicKeyBase64)
  };
}
