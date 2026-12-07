import { ref } from 'vue';
import { notesApi } from '../api.js';

export function useNotes() {
  const notes = ref([]);
  const loading = ref(true);
  const loadError = ref('');

  const without = (id) => notes.value.filter((n) => n.id !== id);

  async function load() {
    loading.value = true;
    loadError.value = '';
    try {
      notes.value = await notesApi.list();
    } catch (err) {
      loadError.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function create(data) {
    const note = await notesApi.create(data);
    notes.value = [note, ...notes.value];
    return note;
  }

  async function update(id, data) {
    try {
      const note = await notesApi.update(id, data);
      notes.value = [note, ...without(id)];
      return note;
    } catch (err) {
      // deleted somewhere else (another tab) - drop it here too
      if (err.status === 404) notes.value = without(id);
      throw err;
    }
  }

  async function remove(id) {
    try {
      await notesApi.remove(id);
    } catch (err) {
      if (err.status !== 404) throw err;
    }
    notes.value = without(id);
  }

  return { notes, loading, loadError, load, create, update, remove };
}
