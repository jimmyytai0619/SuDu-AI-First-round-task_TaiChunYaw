<script setup>
import BaseModal from './BaseModal.vue';

defineProps({
  note: Object, // dialog is open while this is set
  busy: Boolean,
  error: String,
});
const emit = defineEmits(['confirm', 'cancel']);
</script>

<template>
  <BaseModal :open="!!note" labelledby="delete-heading" @close="emit('cancel')">
    <div class="p-6">
      <div class="flex gap-4">
        <div class="grid size-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
          <svg viewBox="0 0 20 20" fill="currentColor" class="size-5" aria-hidden="true">
            <path
              fill-rule="evenodd"
              d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
              clip-rule="evenodd"
            />
          </svg>
        </div>
        <div class="min-w-0">
          <h2 id="delete-heading" class="font-display text-xl font-semibold text-stone-900">Delete this note?</h2>
          <p class="mt-1.5 text-sm text-stone-600">
            <span class="font-medium break-words text-stone-800">“{{ note?.title }}”</span>
            will be permanently deleted. This can't be undone.
          </p>
          <p v-if="error" role="alert" class="mt-3 text-sm text-red-600">{{ error }}</p>
        </div>
      </div>

      <div class="mt-6 flex justify-end gap-2">
        <button
          type="button"
          data-autofocus
          class="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100"
          @click="emit('cancel')"
        >
          Cancel
        </button>
        <button
          type="button"
          :disabled="busy"
          class="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
          @click="emit('confirm')"
        >
          {{ busy ? 'Deleting…' : 'Delete' }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>
