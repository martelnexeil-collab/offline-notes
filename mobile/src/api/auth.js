import { Platform } from 'react-native';
import client from './client';

export async function login({ email, password }) {
  const res = await client.post('/login', { email, password, device_name: Platform.OS });
  return res.data; // { message, token, user }
}

export async function register({ name, email, password, password_confirmation }) {
  const res = await client.post('/register', {
    name,
    email,
    password,
    password_confirmation,
    device_name: Platform.OS,
  });
  return res.data; // { message, token, user }
}

export async function me() {
  const res = await client.get('/me');
  return res.data.user;
}

export async function logout() {
  await client.post('/logout');
}
