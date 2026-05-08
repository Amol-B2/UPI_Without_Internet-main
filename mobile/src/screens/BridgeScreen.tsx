import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Device, State } from "react-native-ble-plx";
import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { deviceId } from "../config";
import { ingestPacket } from "../services/api";
import { bleTransport } from "../services/bleTransport";
import { listPackets, markUploaded } from "../services/storage";
import { colors } from "../theme";
import type { StoredPacket } from "../types";

export function BridgeScreen() {
  const [packets, setPackets] = useState<StoredPacket[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [bleState, setBleState] = useState<State | "unknown">("unknown");
  const [devices, setDevices] = useState<Device[]>([]);

  const reload = useCallback(() => setPackets(listPackets()), []);
  useFocusEffect(reload);

  async function uploadAll() {
    setBusy(true);
    setMessage("");
    try {
      const pending = packets.filter((item) => !item.uploadedAt);
      for (const item of pending) {
        const result = await ingestPacket(item.packet, deviceId, 0);
        markUploaded(item.packet.packetId, result.outcome);
      }
      reload();
      setMessage(`Uploaded ${pending.length} packet(s)`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function checkBle() {
    const state = await bleTransport.getState();
    setBleState(state);
  }

  function scan() {
    setDevices([]);
    bleTransport.scan((device) => {
      setDevices((prev) =>
        prev.some((item) => item.id === device.id) ? prev : [...prev, device]
      );
    });
    setTimeout(() => bleTransport.stopScan(), 8000);
  }

  return (
    <Screen>
      <View style={styles.panel}>
        <Text style={styles.title}>Bridge {deviceId}</Text>
        <Text style={styles.meta}>{packets.filter((item) => !item.uploadedAt).length} pending packets</Text>
        <Button disabled={busy} title="Upload Pending Packets" onPress={uploadAll} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.title}>Nearby Transfer</Text>
        <Text style={styles.meta}>BLE state: {bleState}</Text>
        <Button title="Check Bluetooth" variant="secondary" onPress={checkBle} />
        <Button title="Scan Nearby Devices" variant="secondary" onPress={scan} />
        {devices.map((device) => (
          <Text key={device.id} style={styles.device}>
            {device.name ?? "Unnamed"} {device.id}
          </Text>
        ))}
      </View>

      {!!message && <Text style={styles.message}>{message}</Text>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 16
  },
  title: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  device: {
    color: colors.ink,
    fontSize: 12
  },
  message: {
    color: colors.accentDark,
    fontWeight: "800"
  }
});
