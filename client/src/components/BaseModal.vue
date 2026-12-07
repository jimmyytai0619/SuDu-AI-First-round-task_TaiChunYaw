<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue';

const props = defineProps({
  open: Boolean,
  labelledby: String,
});
const emit = defineEmits(['close']);

const panel = ref(null);
let returnFocusTo = null;

function onKeydown(e) {
  if (e.key === 'Escape') emit('close');
}

function cleanup() {
  document.removeEventListener('keydown', onKeydown);
  document.body.style.overflow = '';
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      returnFocusTo = document.activeElement;
      document.addEventListener('keydown', onKeydown);
      document.body.style.overflow = 'hidden';
      await nextTick();
      const target =
        panel.value?.querySelector('[data-autofocus]') ??
        panel.value?.querySelector('input, textarea, button');
      target?.focus();
    } else {
      cleanup();
      returnFocusTo?.focus?.();
    }
  },
);

onBeforeUnmount(cleanup);
</script>

<template>
  <Teleport to="body">
    <Transition name="modal" :duration="200">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      >
        <div class="backdrop absolute inset-0 bg-stone-900/40 backdrop-blur-[2px]" @click="emit('close')" />
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="labelledby"
          class="panel relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-lg sm:rounded-2xl"
        >
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
