<script setup>
import { ref, computed, watch } from 'vue';
import BaseModal from './BaseModal.vue';

const TITLE_MAX = 200;

const props = defineProps({
  open: Boolean,
  note: Object, // null when creating
  saving: Boolean,
  error: Object, // { message, fields } from the API
});
const emit = defineEmits(['submit', 'close']);

const title = ref('');
const content = ref('');
const triedSubmit = ref(false);
const fieldErrors = ref({});

watch(
  () => props.open,
  (open) => {
    if (!open) return;
    title.value = props.note?.title ?? '';
    content.value = props.note?.content ?? '';
    triedSubmit.value = false;
    fieldErrors.value = {};
  },
);

watch(
  () => props.error,
  (error) => (fieldErrors.value = { ...error?.fields }),
);

// drop a server error as soon as the user edits that field
watch(title, () => delete fieldErrors.value.title);
watch(content, () => delete fieldErrors.value.content);

const titleError = computed(() => {
  if (fieldErrors.value.title) return fieldErrors.value.title;
  if (triedSubmit.value && !title.value.trim()) return 'Give your note a title.';
  return '';
});

const isEditing = computed(() => !!props.note);

function submit() {
  triedSubmit.value = true;
  if (!title.value.trim() || props.saving) return;
  emit('submit', { title: title.value.trim(), content: content.value });
}
</script>

<template>
  <BaseModal :open="open" labelledby="editor-heading" @close="emit('close')">
    <form
      novalidate
      @submit.prevent="submit"
      @keydown.meta.enter.prevent="submit"
      @keydown.ctrl.enter.prevent="submit"
    >
      <div class="px-6 pt-6">
        <h2 id="editor-heading" class="font-display text-xl font-semibold text-stone-900">
          {{ isEditing ? 'Edit note' : 'New note' }}
        </h2>
      </div>

      <div class="space-y-5 px-6 pt-5">
        <div>
          <label for="note-title" class="mb-1.5 block text-sm font-medium text-stone-700">Title</label>
          <input
            id="note-title"
            v-model="title"
            type="text"
            :maxlength="TITLE_MAX"
            autocomplete="off"
            placeholder="What's this about?"
            :aria-invalid="!!titleError"
            aria-describedby="note-title-error"
            class="w-full rounded-lg border bg-white px-3.5 py-2.5 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-4"
            :class="
              titleError
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                : 'border-stone-300 focus:border-stone-500 focus:ring-stone-500/10'
            "
          />
          <div class="mt-1.5 flex min-h-4 justify-between gap-4 text-xs">
            <p id="note-title-error" class="text-red-600">{{ titleError }}</p>
            <span v-if="title.length > TITLE_MAX - 50" class="shrink-0 tabular-nums text-stone-400">
              {{ title.length }}/{{ TITLE_MAX }}
            </span>
          </div>
        </div>

        <div>
          <label for="note-content" class="mb-1.5 block text-sm font-medium text-stone-700">
            Content <span class="font-normal text-stone-400">(optional)</span>
          </label>
          <textarea
            id="note-content"
            v-model="content"
            rows="8"
            placeholder="Write anything…"
            aria-describedby="note-content-error"
            class="w-full resize-y rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-stone-500 focus:outline-none focus:ring-4 focus:ring-stone-500/10"
          />
          <p v-if="fieldErrors.content" id="note-content-error" class="mt-1.5 text-xs text-red-600">
            {{ fieldErrors.content }}
          </p>
        </div>

        <p
          v-if="error?.message"
          role="alert"
          class="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700 ring-1 ring-red-200"
        >
          {{ error.message }}
        </p>
      </div>

      <div class="mt-6 flex items-center gap-3 border-t border-stone-100 px-6 py-4">
        <span class="hidden text-xs text-stone-400 sm:block">
          <kbd class="font-sans">Ctrl</kbd> / <kbd class="font-sans">⌘</kbd> + Enter to save
        </span>
        <div class="ml-auto flex gap-2">
          <button
            type="button"
            class="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100"
            @click="emit('close')"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="saving"
            class="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-stone-700 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
          >
            {{ saving ? 'Saving…' : isEditing ? 'Save changes' : 'Create note' }}
          </button>
        </div>
      </div>
    </form>
  </BaseModal>
</template>
