import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Screen } from "../components/Screen";
import { Segmented } from "../components/Segmented";
import { demoUsers, DemoUser } from "../config";
import { fetchServerKey } from "../services/api";
import { createEncryptedPacket } from "../services/crypto";
import { getSelectedUser, savePacket } from "../services/storage";
import { colors } from "../theme";

export function SendScreen() {
  const sender = getSelectedUser() as DemoUser;
  const receiverOptions = useMemo(
    () => demoUsers.filter((user) => user !== sender) as DemoUser[],
    [sender]
  );
  const [receiver, setReceiver] = useState<DemoUser>(receiverOptions[0]);
  const [amount, setAmount] = useState("100.00");
  const [pin, setPin] = useState("1234");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function createPacket() {
    setBusy(true);
    setMessage("");
    try {
      const serverKey = await fetchServerKey();
      const packet = await createEncryptedPacket(
        sender,
        receiver,
        amount,
        pin,
        serverKey.publicKey
      );
      savePacket({
        packet,
        direction: "outbox",
        ownerVpa: sender,
        peerVpa: receiver,
        amount,
        createdAt: Date.now()
      });
      setMessage(`Queued packet ${packet.packetId.slice(0, 8)}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Packet creation failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={styles.panel}>
        <Text style={styles.title}>From {sender}</Text>
        <Segmented options={receiverOptions} value={receiver} onChange={setReceiver} />
        <Field
          keyboardType="decimal-pad"
          label="Amount"
          onChangeText={setAmount}
          value={amount}
        />
        <Field
          keyboardType="number-pad"
          label="Demo PIN"
          onChangeText={setPin}
          secureTextEntry
          value={pin}
        />
        <Button disabled={busy || !amount || !pin} title="Create Offline Packet" onPress={createPacket} />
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
    gap: 14,
    padding: 16
  },
  title: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  message: {
    color: colors.accentDark,
    fontWeight: "700"
  }
});
