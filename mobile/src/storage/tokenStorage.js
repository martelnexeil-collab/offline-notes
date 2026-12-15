import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

// The Sanctum token is stored in SecureStore (encrypted Keychain / Keystore).
// Expo Web has no SecureStore, so AsyncStorage is used as a fallback there.
const KEY = 'offlinenotes_token';
const isWeb = Platform.OS === 'web';

export async function getToken() {
  try {
    return isWeb ? await AsyncStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
  } catch {
    return null;
  }
}

export async function saveToken(token) {
  if (isWeb) return AsyncStorage.setItem(KEY, token);
  return SecureStore.setItemAsync(KEY, token);
}

export async function removeToken() {
  try {
    if (isWeb) return await AsyncStorage.removeItem(KEY);
    return await SecureStore.deleteItemAsync(KEY);
  } catch {
    return null;
  }
}
