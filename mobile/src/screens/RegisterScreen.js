import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { colors } from '../theme';
import { getErrorMessage, getFieldErrors, isValidationError } from '../utils/errors';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    setErrors({});
    setLoading(true);
    try {
      await register({ ...form, email: form.email.trim(), name: form.name.trim() });
    } catch (e) {
      setLoading(false);
      if (isValidationError(e)) setErrors(getFieldErrors(e)); // e.g. "The email has already been taken."
      else Alert.alert('Registration failed', getErrorMessage(e));
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create account</Text>

        <Input label="Name" value={form.name} onChangeText={set('name')} placeholder="Juan Dela Cruz" error={errors.name} />
        <Input label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" error={errors.email} />
        <Input label="Password (min. 8 characters)" value={form.password} onChangeText={set('password')} secureTextEntry error={errors.password} />
        <Input label="Confirm password" value={form.password_confirmation} onChangeText={set('password_confirmation')} secureTextEntry />

        <Button title="Register" onPress={submit} loading={loading} />

        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 18 }}>
          <Text style={styles.link}>Already have an account? <Text style={{ fontWeight: '700' }}>Log in</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 20 },
  link: { textAlign: 'center', color: colors.primary },
});
