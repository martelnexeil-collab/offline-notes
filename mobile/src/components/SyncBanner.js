import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNotes } from '../context/NotesContext';
import { colors } from '../theme';

/** Shows the connection / sync status at the top of the notes list. */
export default function SyncBanner() {
  const { isOnline, pendingCount, isSyncing, syncError, syncNow } = useNotes();

  if (!isOnline) {
    return (
      <View style={[styles.bar, { backgroundColor: '#FEF3C7' }]}>
        <Text style={[styles.text, { color: '#92400E' }]}>
          📴 Offline mode — {pendingCount > 0 ? `${pendingCount} change(s) will sync later` : 'your notes are saved on this phone'}
        </Text>
      </View>
    );
  }

  if (isSyncing) {
    return (
      <View style={[styles.bar, { backgroundColor: '#E0E7FF' }]}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.text, { color: colors.primary, marginLeft: 8 }]}>Syncing…</Text>
      </View>
    );
  }

  if (pendingCount > 0 || syncError) {
    return (
      <View style={[styles.bar, { backgroundColor: syncError ? '#FEE2E2' : '#E0E7FF' }]}>
        <Text style={[styles.text, { flex: 1, color: syncError ? colors.danger : colors.primary }]}>
          {syncError ? `⚠ ${syncError}` : `⏳ ${pendingCount} change(s) waiting to sync`}
        </Text>
        <TouchableOpacity onPress={syncNow}>
          <Text style={[styles.text, { fontWeight: '800', color: colors.primary }]}>Sync now</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 9 },
  text: { fontSize: 13, fontWeight: '600' },
});
