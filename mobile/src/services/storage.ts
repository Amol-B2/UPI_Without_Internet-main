import { MMKV } from "react-native-mmkv";
import type { StoredPacket } from "../types";

const storage = new MMKV({ id: "upi-mesh-demo" });
const selectedUserKey = "selected-user";
const packetsKey = "packets";
const apiBaseUrlKey = "api-base-url";

export function getSelectedUser() {
  return storage.getString(selectedUserKey) ?? "alice@demo";
}

export function setSelectedUser(vpa: string) {
  storage.set(selectedUserKey, vpa);
}

export function getSavedApiBaseUrl() {
  return storage.getString(apiBaseUrlKey);
}

export function saveApiBaseUrl(url: string) {
  storage.set(apiBaseUrlKey, url);
}

export function listPackets(): StoredPacket[] {
  const raw = storage.getString(packetsKey);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as StoredPacket[];
  } catch {
    return [];
  }
}

export function savePacket(packet: StoredPacket) {
  const packets = listPackets();
  const exists = packets.some((item) => item.packet.packetId === packet.packet.packetId);
  if (!exists) {
    storage.set(packetsKey, JSON.stringify([packet, ...packets]));
  }
}

export function importPacket(packet: StoredPacket) {
  savePacket({ ...packet, direction: "inbox" });
}

export function markUploaded(packetId: string, outcome: string) {
  const packets = listPackets().map((item) =>
    item.packet.packetId === packetId
      ? { ...item, uploadedAt: Date.now(), uploadOutcome: outcome }
      : item
  );
  storage.set(packetsKey, JSON.stringify(packets));
}

export function clearPackets() {
  storage.delete(packetsKey);
}
