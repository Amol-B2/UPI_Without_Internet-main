import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { clearPackets, listPackets } from "../services/storage";
import { colors } from "../theme";
import type { StoredPacket } from "../types";

export function PacketsScreen() {
  const [packets, setPackets] = useState<StoredPacket[]>([]);

  const reload = useCallback(() => setPackets(listPackets()), []);
  useFocusEffect(reload);

  function clear() {
    clearPackets();
    reload();
  }

  return (
    <Screen>
      <Button title="Reload Packets" variant="secondary" onPress={reload} />
      <Button title="Clear Local Queue" variant="danger" onPress={clear} />

      {packets.map((item) => (
        <View key={item.packet.packetId} style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.packetId}>{item.packet.packetId.slice(0, 8)}</Text>
              <Text style={styles.meta}>
                {item.direction} TTL {item.packet.ttl}
              </Text>
            </View>
            <Text style={styles.amount}>{item.amount ? `Rs ${item.amount}` : ""}</Text>
          </View>
          <Text style={styles.meta}>
            {item.ownerVpa}
            {item.peerVpa ? ` to ${item.peerVpa}` : ""}
          </Text>
          {item.uploadOutcome && <Text style={styles.settled}>{item.uploadOutcome}</Text>}
          <View style={styles.qrWrap}>
            <QRCode value={JSON.stringify(item)} size={168} />
          </View>
        </View>
      ))}

      {!packets.length && <Text style={styles.empty}>No local packets</Text>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 8,
    borderWidth: 1,
    gap: 10,
    padding: 16
  },
  cardHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  packetId: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600"
  },
  amount: {
    color: colors.ink,
    fontWeight: "800"
  },
  settled: {
    color: colors.accentDark,
    fontWeight: "800"
  },
  qrWrap: {
    alignItems: "center",
    paddingTop: 6
  },
  empty: {
    color: colors.muted,
    fontWeight: "700",
    textAlign: "center"
  }
});
