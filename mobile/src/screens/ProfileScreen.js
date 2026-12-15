import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNotes } from '../context/NotesContext';
import Button from '../components/Button';
import { colors } from '../theme';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { isOnline, pendingCount, lastSync, syncNow, isSyncing, notes } = useNotes();

  const confirmLogout = () => {
    const extra = pendingCount > 0 ? `\n\nYou still have ${pendingCount} unsynced change(s). They stay on this device until you log in again.` : '';
    Alert.alert('Log out', `Do you want to log out?${extra}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.card}>
        <Text style={styles.avatar}>👤</Text>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.card}>
        <Row label="Connection" value={isOnline ? '🟢 Online' : '🔴 Offline'} />
        <Row label="Total notes" value={String(notes.length)} />
        <Row label="Pending changes" value={String(pendingCount)} />
        <Row label="Last sync" value={lastSync ? new Date(lastSync).toLocaleString() : 'Never'} />
        <Button title="Sync now" variant="outline" onPress={syncNow} loading={isSyncing} disabled={!isOnline} style={{ marginTop: 12 }} />
      </View>

      <Button title="Log out" variant="danger" onPress={confirmLogout} />
    </ScrollView>
  );
}

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  avatar: { fontSize: 44, textAlign: 'center' },
  name: { fontSize: 20, fontWeight: '800', textAlign: 'center', color: colors.text, marginTop: 6 },
  email: { textAlign: 'center', color: colors.muted, marginTop: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  rowLabel: { color: colors.muted },
  rowValue: { color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
});
