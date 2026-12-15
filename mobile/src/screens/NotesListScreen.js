import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNotes } from '../context/NotesContext';
import NoteCard from '../components/NoteCard';
import EmptyState from '../components/EmptyState';
import SyncBanner from '../components/SyncBanner';
import { colors } from '../theme';

export default function NotesListScreen({ navigation }) {
  const { notes, loading, refreshing, refresh } = useNotes();
  const [query, setQuery] = useState('');

  // Search runs on the local copy, so it also works offline
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((n) => n.title.toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q));
  }, [notes, query]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 10, color: colors.muted }}>Loading notes…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SyncBanner />
      <TextInput
        style={styles.search}
        placeholder="Search notes…"
        placeholderTextColor={colors.muted}
        value={query}
        onChangeText={setQuery}
        clearButtonMode="while-editing"
      />

      <FlatList
        data={filtered}
        keyExtractor={(n) => n.client_id}
        renderItem={({ item }) => <NoteCard note={item} onPress={() => navigation.navigate('NoteDetail', { clientId: item.client_id })} />}
        contentContainerStyle={{ padding: 16, paddingBottom: 100, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} tintColor={colors.primary} />}
        ListEmptyComponent={
          <EmptyState
            title={query ? 'No matching notes' : 'No notes yet'}
            subtitle={query ? 'Try a different keyword.' : 'Tap the + button to write your first note.'}
          />
        }
      />

      <TouchableOpacity style={styles.fab} activeOpacity={0.85} onPress={() => navigation.navigate('NoteForm')}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  search: {
    backgroundColor: colors.card,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  fabText: { color: '#fff', fontSize: 30, marginTop: -2 },
});
