import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { colors } from '../theme';
import { getErrorMessage, getFieldErrors, isValidationError } from '../utils/errors';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setErrors({});
    setLoading(true);
    try {
      await login({ email: email.trim(), password });
      // success: the navigator switches to the main tabs automatically
    } catch (e) {
      setLoading(false);
      if (isValidationError(e)) setErrors(getFieldErrors(e));
      else Alert.alert('Login failed', getErrorMessage(e));
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>📝</Text>
        <Text style={styles.title}>Offline Notes</Text>
        <Text style={styles.subtitle}>Write anywhere. Sync when you are back online.</Text>

        <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" error={errors.email} />
        <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" error={errors.password} />

        <Button title="Log in" onPress={submit} loading={loading} />

        <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{ marginTop: 18 }}>
          <Text style={styles.link}>No account yet? <Text style={{ fontWeight: '700' }}>Register</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { fontSize: 56, textAlign: 'center' },
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center', color: colors.text },
  subtitle: { textAlign: 'center', color: colors.muted, marginBottom: 28, marginTop: 4 },
  link: { textAlign: 'center', color: colors.primary },
});
