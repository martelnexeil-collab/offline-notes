import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors } from '../theme';

/** variant: 'primary' | 'outline' | 'danger' */
export default function Button({ title, onPress, loading = false, disabled = false, variant = 'primary', style }) {
  const isOutline = variant === 'outline';
  const bg = variant === 'danger' ? colors.danger : isOutline ? 'transparent' : colors.primary;
  const textColor = isOutline ? colors.primary : '#fff';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.btn,
        { backgroundColor: bg },
        isOutline && { borderWidth: 1, borderColor: colors.primary },
        (disabled || loading) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={textColor} /> : <Text style={[styles.text, { color: textColor }]}>{title}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: 10, paddingVertical: 13, alignItems: 'center', justifyContent: 'center', minHeight: 46 },
  text: { fontSize: 15, fontWeight: '700' },
});
