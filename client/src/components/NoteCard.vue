<script setup>
import { computed } from 'vue';
import { timeAgo, fullDate } from '../time.js';

const props = defineProps({
  note: { type: Object, required: true },
});
const emit = defineEmits(['edit', 'delete']);

const wasEdited = computed(() => props.note.updated_at !== props.note.created_at);
</script>

<template>
  <article
    class="group relative flex flex-col rounded-xl border border-stone-200/80 bg-white p-5 shadow-sm shadow-stone-900/[0.03] transition duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-lg hover:shadow-stone-900/[0.06] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-stone-400"
  >
    <h3 class="font-display text-lg leading-snug font-semibold break-words text-stone-900">
      <!-- the ::after stretches this button over the whole card, so clicking anywhere opens it -->
      <button
        type="button"
        class="text-left after:absolute after:inset-0 after:rounded-xl focus:outline-none"
        @click="emit('edit')"
      >
        {{ note.title }}
      </button>
    </h3>

    <p
      v-if="note.content"
      class="mt-2 line-clamp-6 text-sm leading-relaxed break-words whitespace-pre-line text-stone-600"
    >
      {{ note.content }}
    </p>
    <p v-else class="mt-2 text-sm text-stone-400 italic">No content</p>

    <div class="mt-auto flex items-center justify-between gap-2 pt-5">
      <time :datetime="note.updated_at" :title="fullDate(note.updated_at)" class="text-xs text-stone-400">
        {{ wasEdited ? 'Edited' : 'Created' }} {{ timeAgo(note.updated_at) }}
      </time>

      <div
        class="relative z-10 flex gap-0.5 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-has-[:focus-visible]:opacity-100"
      >
        <button
          type="button"
          :aria-label="`Edit “${note.title}”`"
          title="Edit"
          class="rounded-md p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-none"
          @click="emit('edit')"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" class="size-4" aria-hidden="true">
            <path
              d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z"
            />
            <path
              d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z"
            />
          </svg>
        </button>
        <button
          type="button"
          :aria-label="`Delete “${note.title}”`"
          title="Delete"
          class="rounded-md p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none"
          @click="emit('delete')"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" class="size-4" aria-hidden="true">
            <path
              fill-rule="evenodd"
              d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
              clip-rule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  </article>
</template>
