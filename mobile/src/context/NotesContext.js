import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAuth } from './AuthContext';
import * as notesApi from '../api/notes';
import { EMPTY_STATE, loadState, saveState, newClientId, sortNotes, mergeServerNotes } from '../offline/noteStore';
import { getErrorMessage, isNetworkError, isValidationError, getFieldErrors } from '../utils/errors';

/**
 * OFFLINE-FIRST notes store.
 *  1. Every change is written to the phone first (AsyncStorage)  -> works with no internet.
 *  2. If online, the change is sent to Laravel right away (validation errors are shown to the user).
 *  3. If offline, it stays "dirty" and is pushed automatically when the connection comes back.
 */
const NotesContext = createContext(null);

export function NotesProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;

  const [data, setData] = useState(EMPTY_STATE);
  const dataRef = useRef(EMPTY_STATE); // always-fresh copy for async code
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const [isOnline, setIsOnline] = useState(true);
  const onlineRef = useRef(true);
  const syncingRef = useRef(false);

  /** Apply a change to the state, keep the ref in sync and persist to the phone. */
  const patch = useCallback(
    (fn) => {
      const next = fn(dataRef.current);
      dataRef.current = next;
      setData(next);
      if (userId) saveState(userId, next).catch(() => {});
      return next;
    },
    [userId]
  );

  const replaceNote = (clientId, fn) => (s) => ({
    ...s,
    notes: s.notes.map((n) => (n.client_id === clientId ? fn(n) : n)),
  });

  /** Push local changes, then pull the latest list from Laravel. */
  const syncNow = useCallback(async () => {
    if (!userId || syncingRef.current) return false;
    syncingRef.current = true;
    setIsSyncing(true);
    setSyncError(null);

    try {
      // 1) deletions
      for (const d of [...dataRef.current.deleted]) {
        try {
          await notesApi.remove(d.id);
        } catch (e) {
          if (e.response?.status !== 404) throw e; // already gone = fine
        }
        patch((s) => ({ ...s, deleted: s.deleted.filter((x) => x.client_id !== d.client_id) }));
      }

      // 2) creates / edits made offline
      for (const n of dataRef.current.notes.filter((x) => x.dirty)) {
        try {
          const saved = await notesApi.pushNote(n);
          patch(
            replaceNote(n.client_id, (x) =>
              x.rev !== n.rev ? { ...x, id: saved.id } : { ...saved, dirty: false, rev: x.rev, sync_error: null }
            )
          );
        } catch (e) {
          if (isValidationError(e)) {
            const msg = Object.values(getFieldErrors(e))[0] || 'Rejected by server';
            patch(replaceNote(n.client_id, (x) => ({ ...x, sync_error: msg })));
          } else {
            throw e;
          }
        }
      }

      // 3) pull
      const server = await notesApi.list();
      patch((s) => ({ ...s, notes: mergeServerNotes(s.notes, server), lastSync: new Date().toISOString() }));
      return true;
    } catch (e) {
      setSyncError(isNetworkError(e) ? 'Server unreachable' : getErrorMessage(e));
      return false;
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [userId, patch]);

  // Load the local copy first (instant, offline-safe), then sync in the background
  useEffect(() => {
    if (!userId) {
      dataRef.current = EMPTY_STATE;
      setData(EMPTY_STATE);
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      const saved = await loadState(userId);
      if (cancelled) return;
      dataRef.current = saved;
      setData(saved);
      if (saved.notes.length > 0) setLoading(false);
      await syncNow();
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, syncNow]);

  // Watch the connection: auto-sync the moment the internet comes back
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online = !!state.isConnected && state.isInternetReachable !== false;
      const wasOnline = onlineRef.current;
      onlineRef.current = online;
      setIsOnline(online);
      if (online && !wasOnline && userId) syncNow();
    });
    return unsubscribe;
  }, [userId, syncNow]);

  // ---------- CRUD (called by the screens) ----------

  const createNote = useCallback(
    async (input) => {
      const now = new Date().toISOString();
      const note = {
        id: null,
        client_id: newClientId(),
        title: input.title.trim(),
        content: input.content ?? '',
        color: input.color ?? '#FFFFFF',
        is_pinned: !!input.is_pinned,
        created_at: now,
        updated_at: now,
        dirty: true,
        rev: 1,
      };
      patch((s) => ({ ...s, notes: [note, ...s.notes] }));

      if (onlineRef.current) {
        try {
          const saved = await notesApi.pushNote(note);
          patch(replaceNote(note.client_id, (x) => ({ ...saved, dirty: false, rev: x.rev })));
        } catch (e) {
          if (isValidationError(e)) {
            patch((s) => ({ ...s, notes: s.notes.filter((x) => x.client_id !== note.client_id) }));
            throw e; // the form shows Laravel's messages
          }
          // network / server down: keep it queued, it syncs later
        }
      }
      return note;
    },
    [patch]
  );

  const updateNote = useCallback(
    async (clientId, changes) => {
      const existing = dataRef.current.notes.find((n) => n.client_id === clientId);
      if (!existing) return null;

      const updated = {
        ...existing,
        ...changes,
        title: (changes.title ?? existing.title).trim(),
        updated_at: new Date().toISOString(),
        dirty: true,
        rev: (existing.rev || 0) + 1,
        sync_error: null,
      };
      patch(replaceNote(clientId, () => updated));

      if (onlineRef.current) {
        try {
          const saved = await notesApi.pushNote(updated);
          patch(replaceNote(clientId, (x) => ({ ...saved, dirty: false, rev: x.rev })));
        } catch (e) {
          if (isValidationError(e)) {
            patch(replaceNote(clientId, () => existing)); // roll back
            throw e;
          }
        }
      }
      return updated;
    },
    [patch]
  );

  const deleteNote = useCallback(
    async (clientId) => {
      const existing = dataRef.current.notes.find((n) => n.client_id === clientId);
      if (!existing) return;

      patch((s) => ({
        ...s,
        notes: s.notes.filter((n) => n.client_id !== clientId),
        deleted: existing.id ? [...s.deleted, { client_id: clientId, id: existing.id }] : s.deleted,
      }));

      if (existing.id && onlineRef.current) {
        try {
          await notesApi.remove(existing.id);
          patch((s) => ({ ...s, deleted: s.deleted.filter((d) => d.client_id !== clientId) }));
        } catch (e) {
          if (e.response?.status === 404) {
            patch((s) => ({ ...s, deleted: s.deleted.filter((d) => d.client_id !== clientId) }));
          }
          // otherwise it stays queued and is retried by syncNow()
        }
      }
    },
    [patch]
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await syncNow();
    setRefreshing(false);
  }, [syncNow]);

  const getNote = useCallback((clientId) => data.notes.find((n) => n.client_id === clientId), [data.notes]);

  const value = useMemo(
    () => ({
      notes: sortNotes(data.notes),
      loading,
      refreshing,
      isSyncing,
      isOnline,
      syncError,
      lastSync: data.lastSync,
      pendingCount: data.notes.filter((n) => n.dirty).length + data.deleted.length,
      getNote,
      createNote,
      updateNote,
      deleteNote,
      refresh,
      syncNow,
    }),
    [data, loading, refreshing, isSyncing, isOnline, syncError, getNote, createNote, updateNote, deleteNote, refresh, syncNow]
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export const useNotes = () => useContext(NotesContext);
