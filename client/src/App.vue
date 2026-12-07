<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import { useNotes } from './composables/useNotes.js';
import NoteCard from './components/NoteCard.vue';
import NoteEditor from './components/NoteEditor.vue';
import DeleteDialog from './components/DeleteDialog.vue';

const { notes, loading, loadError, load, create, update, remove } = useNotes();

const query = ref('');
const filteredNotes = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return notes.value;
  return notes.value.filter(
    (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q),
  );
});

// toast
const toast = ref('');
let toastTimer;
function showToast(message) {
  toast.value = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = ''), 2500);
}

// create / edit
const editor = reactive({ open: false, note: null, saving: false, error: null });

function openEditor(note = null) {
  Object.assign(editor, { open: true, note, saving: false, error: null });
}

async function saveNote(data) {
  editor.saving = true;
  editor.error = null;
  try {
    if (editor.note) {
      await update(editor.note.id, data);
      showToast('Note updated');
    } else {
      await create(data);
      query.value = '';
      showToast('Note created');
    }
    editor.open = false;
  } catch (err) {
    if (err.status === 404) {
      editor.open = false;
      showToast('That note no longer exists');
    } else {
      // field errors show under their inputs, anything else as a message
      const hasFieldErrors = Object.keys(err.fields).length > 0;
      editor.error = { message: hasFieldErrors ? '' : err.message, fields: err.fields };
    }
  } finally {
    editor.saving = false;
  }
}

// delete
const deleting = reactive({ note: null, busy: false, error: '' });

function askDelete(note) {
  Object.assign(deleting, { note, busy: false, error: '' });
}

async function confirmDelete() {
  deleting.busy = true;
  deleting.error = '';
  try {
    await remove(deleting.note.id);
    deleting.note = null;
    showToast('Note deleted');
  } catch (err) {
    deleting.error = err.message;
  } finally {
    deleting.busy = false;
  }
}

// "n" for a new note, "/" to search
function onKeydown(e) {
  const typing = e.target.closest('input, textarea, [contenteditable]');
  if (typing || editor.open || deleting.note || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'n') {
    e.preventDefault();
    openEditor();
  } else if (e.key === '/') {
    e.preventDefault();
    document.getElementById('search')?.focus();
  }
}

onMounted(() => {
  load();
  window.addEventListener('keydown', onKeydown);
});
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div class="min-h-dvh">
    <header class="sticky top-0 z-20 border-b border-stone-200/70 bg-paper/85 backdrop-blur-md">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
        <div class="mr-auto flex items-baseline gap-2">
          <h1 class="font-display text-2xl font-semibold tracking-tight text-stone-900">Notes</h1>
          <span v-if="!loading && notes.length" class="text-sm text-stone-400 tabular-nums">
            {{ notes.length }}
          </span>
        </div>

        <div class="relative order-last w-full sm:order-none sm:w-64">
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          >
            <path
              fill-rule="evenodd"
              d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
              clip-rule="evenodd"
            />
          </svg>
          <label for="search" class="sr-only">Search notes</label>
          <input
            id="search"
            v-model="query"
            type="search"
            placeholder="Search notes"
            class="w-full rounded-lg border border-stone-300 bg-white/80 py-2 pr-3 pl-9 text-sm placeholder:text-stone-400 focus:border-stone-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-stone-500/10"
          />
        </div>

        <button
          type="button"
          class="flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-stone-700 active:scale-[0.98]"
          @click="openEditor()"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" class="-ml-1 size-4" aria-hidden="true">
            <path
              d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z"
            />
          </svg>
          New note
        </button>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div v-if="loading" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading notes">
        <div v-for="i in 6" :key="i" class="h-40 animate-pulse rounded-xl border border-stone-200/80 bg-white/60 p-5">
          <div class="h-4 w-2/3 rounded bg-stone-200" />
          <div class="mt-4 h-3 w-full rounded bg-stone-100" />
          <div class="mt-2 h-3 w-5/6 rounded bg-stone-100" />
        </div>
      </div>

      <div v-else-if="loadError" class="mx-auto max-w-sm py-20 text-center">
        <p class="font-display text-xl text-stone-900">Couldn't load your notes</p>
        <p class="mt-2 text-sm text-stone-500">{{ loadError }}</p>
        <button
          type="button"
          class="mt-5 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium transition hover:bg-stone-50"
          @click="load"
        >
          Try again
        </button>
      </div>

      <div v-else-if="!notes.length" class="mx-auto max-w-sm py-20 text-center">
        <div class="mx-auto mb-6 h-24 w-20 rotate-[-4deg] rounded-lg border border-stone-200 bg-white p-3 shadow-md">
          <div class="h-2 w-10 rounded bg-stone-200" />
          <div class="mt-3 h-1.5 w-full rounded bg-stone-100" />
          <div class="mt-1.5 h-1.5 w-4/5 rounded bg-stone-100" />
          <div class="mt-1.5 h-1.5 w-3/5 rounded bg-stone-100" />
        </div>
        <p class="font-display text-xl text-stone-900">No notes yet</p>
        <p class="mt-2 text-sm text-stone-500">Jot down an idea, a to-do list, anything.</p>
        <button
          type="button"
          class="mt-5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-stone-700"
          @click="openEditor()"
        >
          Write your first note
        </button>
      </div>

      <template v-else>
        <p v-if="!filteredNotes.length" class="py-20 text-center text-stone-500">
          No notes match “{{ query }}”.
          <button type="button" class="font-medium text-stone-900 underline underline-offset-2" @click="query = ''">
            Clear search
          </button>
        </p>

        <TransitionGroup tag="div" name="list" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <NoteCard
            v-for="note in filteredNotes"
            :key="note.id"
            :note="note"
            @edit="openEditor(note)"
            @delete="askDelete(note)"
          />
        </TransitionGroup>
      </template>
    </main>

    <NoteEditor
      :open="editor.open"
      :note="editor.note"
      :saving="editor.saving"
      :error="editor.error"
      @submit="saveNote"
      @close="editor.open = false"
    />

    <DeleteDialog
      :note="deleting.note"
      :busy="deleting.busy"
      :error="deleting.error"
      @confirm="confirmDelete"
      @cancel="deleting.note = null"
    />

    <div class="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4" aria-live="polite">
      <Transition name="toast">
        <div v-if="toast" class="rounded-full bg-stone-900 px-4 py-2 text-sm text-white shadow-lg">
          {{ toast }}
        </div>
      </Transition>
    </div>
  </div>
</template>
