import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme';

export default function NoteCard({ note, onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.card, { backgroundColor: note.color || '#fff' }]}>
      <View style={styles.row}>
        <Text style={styles.title} numberOfLines={1}>
          {note.is_pinned ? '📌 ' : ''}
          {note.title}
        </Text>
        {note.dirty ? (
          <Text style={[styles.badge, note.sync_error && { color: colors.danger }]}>
            {note.sync_error ? '⚠ Sync failed' : '⏳ Pending'}
          </Text>
        ) : null}
      </View>
      {note.content ? (
        <Text style={styles.content} numberOfLines={2}>
          {note.content}
        </Text>
      ) : null}
      <Text style={styles.date}>{new Date(note.updated_at).toLocaleString()}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text },
  badge: { fontSize: 11, color: colors.warning, fontWeight: '600', marginLeft: 8 },
  content: { marginTop: 6, color: colors.text, fontSize: 14, lineHeight: 20 },
  date: { marginTop: 8, fontSize: 11, color: colors.muted },
});
