import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Screen } from "../components/Screen";
import { Segmented } from "../components/Segmented";
import { demoUsers, DemoUser } from "../config";
import { fetchAccounts, fetchTransactions, getApiBaseUrl, setApiBaseUrl } from "../services/api";
import {
  getSavedApiBaseUrl,
  getSelectedUser,
  saveApiBaseUrl,
  setSelectedUser
} from "../services/storage";
import { colors } from "../theme";
import type { Account, Transaction } from "../types";

export function HomeScreen() {
  const [selected, setSelected] = useState<DemoUser>(getSelectedUser() as DemoUser);
  const [apiUrl, setApiUrl] = useState(getSavedApiBaseUrl() ?? getApiBaseUrl());
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const currentAccount = useMemo(
    () => accounts.find((account) => account.vpa === selected),
    [accounts, selected]
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      setApiBaseUrl(apiUrl);
      saveApiBaseUrl(apiUrl);
      const [nextAccounts, nextTransactions] = await Promise.all([
        fetchAccounts(),
        fetchTransactions()
      ]);
      setAccounts(nextAccounts);
      setTransactions(nextTransactions);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to reach backend");
    } finally {
      setLoading(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function chooseUser(user: DemoUser) {
    setSelected(user);
    setSelectedUser(user);
  }

  return (
    <Screen>
      <View style={styles.panel}>
        <Text style={styles.kicker}>Current wallet</Text>
        <Text style={styles.user}>{selected}</Text>
        <Text style={styles.balance}>
          {currentAccount ? `Rs ${Number(currentAccount.balance).toFixed(2)}` : "Offline"}
        </Text>
      </View>

      <Segmented options={demoUsers} value={selected} onChange={chooseUser} />

      <Field
        autoCapitalize="none"
        label="Backend API"
        onChangeText={setApiUrl}
        value={apiUrl}
      />
      <Button disabled={loading} title="Refresh" onPress={refresh} />
      {!!message && <Text style={styles.error}>{message}</Text>}

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>Recent ledger</Text>
        {transactions.slice(0, 6).map((tx) => (
          <View key={tx.id} style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>
                {tx.senderVpa} to {tx.receiverVpa}
              </Text>
              <Text style={styles.meta}>{tx.status} via {tx.bridgeNodeId}</Text>
            </View>
            <Text style={styles.amount}>Rs {Number(tx.amount).toFixed(2)}</Text>
          </View>
        ))}
        {!transactions.length && <Text style={styles.meta}>No transactions yet</Text>}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 8,
    borderWidth: 1,
    gap: 10,
    padding: 16
  },
  kicker: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  user: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: "800"
  },
  balance: {
    color: colors.accentDark,
    fontSize: 34,
    fontWeight: "800"
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800"
  },
  row: {
    alignItems: "center",
    borderTopColor: colors.line,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 10
  },
  rowTitle: {
    color: colors.ink,
    fontWeight: "700"
  },
  meta: {
    color: colors.muted,
    fontSize: 12
  },
  amount: {
    color: colors.ink,
    fontWeight: "800"
  },
  error: {
    color: colors.danger,
    fontWeight: "700"
  }
});
