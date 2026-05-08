export type Account = {
  vpa: string;
  holderName: string;
  balance: number;
  version?: number;
};

export type Transaction = {
  id: number;
  packetHash: string;
  senderVpa: string;
  receiverVpa: string;
  amount: number;
  signedAt: string;
  settledAt: string;
  bridgeNodeId: string;
  hopCount: number;
  status: "SETTLED" | "REJECTED";
};

export type PaymentInstruction = {
  senderVpa: string;
  receiverVpa: string;
  amount: string;
  pinHash: string;
  nonce: string;
  signedAt: number;
};

export type MeshPacket = {
  packetId: string;
  ttl: number;
  createdAt: number;
  ciphertext: string;
};

export type StoredPacket = {
  packet: MeshPacket;
  direction: "outbox" | "inbox";
  ownerVpa: string;
  peerVpa?: string;
  amount?: string;
  createdAt: number;
  uploadedAt?: number;
  uploadOutcome?: string;
};

export type ServerKeyResponse = {
  publicKey: string;
  algorithm: string;
  hybridScheme: string;
};

export type IngestResult = {
  outcome: "SETTLED" | "DUPLICATE_DROPPED" | "INVALID";
  packetHash: string;
  reason?: string;
  transactionId?: number;
};
