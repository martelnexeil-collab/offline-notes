import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNotes } from '../context/NotesContext';
import Button from '../components/Button';
import { colors } from '../theme';
import { getErrorMessage } from '../utils/errors';

export default function NoteDetailScreen({ route, navigation }) {
  const { clientId } = route.params;
  const { getNote, updateNote, deleteNote } = useNotes();
  const note = getNote(clientId);
  const [busy, setBusy] = useState(false);

  // The note disappears from the list after it is deleted -> go back
  useEffect(() => {
    if (!note) navigation.goBack();
  }, [note, navigation]);

  if (!note) return null;

  const togglePin = async () => {
    setBusy(true);
    try {
      await updateNote(clientId, { is_pinned: !note.is_pinned });
    } catch (e) {
      Alert.alert('Could not update', getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert('Delete note', 'This note will be removed. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteNote(clientId) },
    ]);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <View style={[styles.paper, { backgroundColor: note.color || '#fff' }]}>
        <Text style={styles.title}>
          {note.is_pinned ? '📌 ' : ''}
          {note.title}
        </Text>
        <Text style={styles.meta}>
          Updated {new Date(note.updated_at).toLocaleString()} · {note.dirty ? '⏳ waiting to sync' : '✅ synced'}
        </Text>
        <Text style={styles.content}>{note.content || 'No content.'}</Text>
      </View>

      <Button title="Edit" onPress={() => navigation.navigate('NoteForm', { clientId })} style={{ marginTop: 16 }} />
      <Button title={note.is_pinned ? 'Unpin' : 'Pin to top'} variant="outline" onPress={togglePin} loading={busy} style={{ marginTop: 10 }} />
      <Button title="Delete" variant="danger" onPress={confirmDelete} style={{ marginTop: 10 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  paper: { borderRadius: 16, padding: 18, borderWidth: 1, borderColor: colors.border, minHeight: 180 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  meta: { fontSize: 12, color: colors.muted, marginTop: 6, marginBottom: 14 },
  content: { fontSize: 16, lineHeight: 24, color: colors.text },
});
