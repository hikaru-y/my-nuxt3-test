<template>
  <v-container>
    <v-data-table
      :headers="headers"
      :items="items"
      class="my-table"
    >
      <template #item.name="{ item }">
        <div
          class="tooltip-trigger"
          @mouseenter="(event) => showTooltip(event, item)"
          @mouseleave="hideTooltip"
        >
          {{ item.name }}
        </div>
      </template>
    </v-data-table>

    <!-- 共通のツールチップ -->
    <div
      v-if="tooltipVisible"
      ref="floating"
      :style="{
        position: strategy,
        top: y + 'px',
        left: x + 'px',
      }"
      class="tooltip"
    >
      {{ tooltipContent }}
    </div>
  </v-container>
</template>

<script setup>
import { ref } from 'vue';
import { useFloating } from '@floating-ui/vue';

const headers = [
  { title: '名前', value: 'name' },
  { title: 'メール', value: 'email' },
];

const items = [
  { name: '田中太郎', email: 'taro@example.com' },
  { name: '山田花子', email: 'hanako@example.com' },
];

// フローティング用の参照
const reference = ref(null);
const floating = ref(null);

// useFloatingの呼び出し
const { x, y, strategy, update } = useFloating({ reference, floating });

// 状態管理
const tooltipVisible = ref(false);
const tooltipContent = ref('');

const showTooltip = (event, item) => {
  reference.value = event.currentTarget;
  tooltipContent.value = `${item.name} のツールチップ`;
  tooltipVisible.value = true;

  // DOMが表示された後に位置を更新
  requestAnimationFrame(() => {
    update();
  });
};

const hideTooltip = () => {
  tooltipVisible.value = false;
};
</script>

<style scoped>
.my-table {
  width: 100%;
}

.tooltip-trigger {
  cursor: pointer;
}

.tooltip {
  z-index: 1000;
  background-color: #333;
  color: white;
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 14px;
  white-space: nowrap;
}
</style>
