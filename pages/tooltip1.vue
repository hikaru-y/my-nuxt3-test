<template>
  <v-container>
    <v-data-table
      :headers="headers"
      :items="items"
      item-value="name"
      class="elevation-1"
    >
      <template #item.name="{ item }">
        <span
          ref="hoverRefs"
          class="hover-cell"
          @mouseenter="showTooltip($event, item.name)"
          @mouseleave="hideTooltip"
        >
          {{ item.name }}
        </span>
      </template>

      <template #item.email="{ item }">
        <span
          ref="hoverRefs"
          class="hover-cell"
          @mouseenter="showTooltip($event, item.email)"
          @mouseleave="hideTooltip"
        >
          {{ item.email }}
        </span>
      </template>
    </v-data-table>

    <!-- 共通のツールチップ -->
    <Teleport to="body">
      <div
        v-if="isTooltipVisible"
        ref="tooltip"
        class="tooltip"
        :style="floatingStyles"
      >
        {{ tooltipContent }}
      </div>
    </Teleport>
  </v-container>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useFloating, offset, autoPlacement, shift } from '@floating-ui/vue';

const headers = [
  { title: '名前', value: 'name' },
  { title: 'メール', value: 'email' },
];

const items = [
  { name: '田中太郎', email: 'taro@example.com' },
  { name: '山田花子', email: 'hanako@example.com' },
  { name: '鈴木一郎', email: 'ichiro@example.com' },
];

const isTooltipVisible = ref(false);
const tooltipContent = ref('');
const tooltip = ref(null);
const reference = ref(null);

const { floatingStyles, update } = useFloating(reference, tooltip, {
  middleware: [offset(8), shift(), autoPlacement()],
});

function showTooltip(event, content) {
  reference.value = event.currentTarget;
  tooltipContent.value = content;
  isTooltipVisible.value = true;

  // Floating UIに位置更新させる
  requestAnimationFrame(() => {
    update();
  });
}

function hideTooltip() {
  isTooltipVisible.value = false;
}
</script>

<style scoped>
.hover-cell {
  cursor: pointer;
  text-decoration: underline dotted;
}

.tooltip {
  position: absolute;
  background-color: #333;
  color: white;
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 13px;
  z-index: 1000;
  max-width: 200px;
  white-space: nowrap;
}
</style>
