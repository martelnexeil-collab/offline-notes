import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useNotes } from '../context/NotesContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { colors, noteColors } from '../theme';
import { getErrorMessage, getFieldErrors, isValidationError } from '../utils/errors';

/** Create (no params) or Edit (params.clientId) a note. */
export default function NoteFormScreen({ route, navigation }) {
  const clientId = route.params?.clientId;
  const { getNote, createNote, updateNote } = useNotes();
  const existing = clientId ? getNote(clientId) : null;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [content, setContent] = useState(existing?.content ?? '');
  const [color, setColor] = useState(existing?.color ?? '#FFFFFF');
  const [pinned, setPinned] = useState(!!existing?.is_pinned);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!title.trim()) {
      setErrors({ title: 'The title field is required.' });
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const payload = { title, content, color, is_pinned: pinned };
      if (existing) await updateNote(clientId, payload);
      else await createNote(payload);
      navigation.goBack();
    } catch (e) {
      setSaving(false);
      if (isValidationError(e)) setErrors(getFieldErrors(e)); // messages come straight from Laravel
      else Alert.alert('Could not save', getErrorMessage(e));
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Input label="Title" value={title} onChangeText={setTitle} placeholder="Note title" maxLength={150} error={errors.title} />
        <Input
          label="Content"
          value={content}
          onChangeText={setContent}
          placeholder="Write something…"
          multiline
          textAlignVertical="top"
          style={{ minHeight: 160 }}
          error={errors.content}
        />

        <Text style={styles.label}>Color</Text>
        <View style={styles.colors}>
          {noteColors.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setColor(c)}
              style={[styles.swatch, { backgroundColor: c }, color === c && styles.swatchActive]}
            />
          ))}
        </View>
        {errors.color ? <Text style={styles.error}>{errors.color}</Text> : null}

        <View style={styles.pinRow}>
          <Text style={styles.label}>📌 Pin to top</Text>
          <Switch value={pinned} onValueChange={setPinned} trackColor={{ true: colors.primary }} />
        </View>

        <Button title={existing ? 'Save changes' : 'Create note'} onPress={submit} loading={saving} style={{ marginTop: 8 }} />
        <Button title="Cancel" variant="outline" onPress={() => navigation.goBack()} disabled={saving} style={{ marginTop: 10 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 8 },
  colors: { flexDirection: 'row', marginBottom: 14 },
  swatch: { width: 38, height: 38, borderRadius: 19, marginRight: 10, borderWidth: 1, borderColor: colors.border },
  swatchActive: { borderWidth: 3, borderColor: colors.primary },
  pinRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  error: { color: colors.danger, fontSize: 12, marginBottom: 8 },
});
