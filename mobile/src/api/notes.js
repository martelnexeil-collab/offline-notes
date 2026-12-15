import client from './client';

// Laravel API Resources wrap the payload in { data: ... }
const unwrap = (res) => res.data.data;

export const list = async (search) =>
  unwrap(await client.get('/notes', { params: search ? { search } : undefined }));

export const show = async (id) => unwrap(await client.get(`/notes/${id}`));
export const create = async (payload) => unwrap(await client.post('/notes', payload));
export const update = async (id, payload) => unwrap(await client.put(`/notes/${id}`, payload));
export const remove = async (id) => (await client.delete(`/notes/${id}`)).data;

/**
 * Push one local note to the server.
 *  - has server id  -> PUT (falls back to POST if it was deleted on the server)
 *  - no server id   -> POST with client_id (safe to retry: the server de-duplicates)
 */
export async function pushNote(note) {
  const payload = {
    client_id: note.client_id,
    title: note.title,
    content: note.content,
    color: note.color,
    is_pinned: !!note.is_pinned,
  };

  if (note.id) {
    try {
      return await update(note.id, payload);
    } catch (e) {
      if (e.response?.status === 404) return create(payload);
      throw e;
    }
  }
  return create(payload);
}
