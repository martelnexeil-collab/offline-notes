import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Local database of the app (AsyncStorage, one record per logged-in user).
 *
 * state = {
 *   notes:    [{ id, client_id, title, content, color, is_pinned, created_at, updated_at, dirty, rev, sync_error }]
 *   deleted:  [{ client_id, id }]   // deletions waiting to be sent to Laravel
 *   lastSync: ISO string | null
 * }
 * dirty = true  -> created/edited while offline, still has to be pushed to the server.
 */
export const EMPTY_STATE = { notes: [], deleted: [], lastSync: null };

const key = (userId) => `offlinenotes:state:${userId}`;

export async function loadState(userId) {
  try {
    const raw = await AsyncStorage.getItem(key(userId));
    return raw ? { ...EMPTY_STATE, ...JSON.parse(raw) } : { ...EMPTY_STATE };
  } catch {
    return { ...EMPTY_STATE };
  }
}

export async function saveState(userId, state) {
  await AsyncStorage.setItem(key(userId), JSON.stringify(state));
}

/** RFC4122 v4 UUID (accepted by Laravel's "uuid" validation rule). */
export function newClientId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Pinned first, then newest first. */
export function sortNotes(notes) {
  return [...notes].sort(
    (a, b) => Number(b.is_pinned) - Number(a.is_pinned) || new Date(b.updated_at) - new Date(a.updated_at)
  );
}

/**
 * Merge the server list into the local list.
 * Local unsynced edits win (they are pushed first); everything else mirrors the server,
 * so notes deleted on another device disappear here too.
 */
export function mergeServerNotes(localNotes, serverNotes) {
  const dirty = new Map(localNotes.filter((n) => n.dirty).map((n) => [n.client_id, n]));

  const merged = serverNotes.map((s) => {
    const local = dirty.get(s.client_id);
    return local ? { ...local, id: s.id } : { ...s, dirty: false, rev: 0 };
  });

  const onServer = new Set(serverNotes.map((s) => s.client_id));
  dirty.forEach((note, clientId) => {
    if (!onServer.has(clientId)) merged.push(note); // created offline, not pushed yet
  });

  return merged;
}
