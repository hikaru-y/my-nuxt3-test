<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, reactive, nextTick } from 'vue';

const { generateItems, headers: baseHeaders } = useMockData();

// ヘッダーにActionsを追加
const headers = computed(() => {
  const h = [...baseHeaders];
  h.splice(6, 0, { title: 'Actions', key: 'actions' });
  return h;
});

// --- 定数 ---
const VIRTUAL_THRESHOLD = 1000;
const INITIAL_VISIBLE_COUNT = 3; // 初期表示件数（業務仕様に合わせて変更可能）

// --- 状態管理 ---
const tab = ref('Tab 1');
const tabs = ['Tab 1', 'Tab 2', 'Tab 3'];
const searchQuery = ref('');
const itemCount = ref(5000);

// 展開状態の管理 (SetでグループIDを保持。デフォルトは空＝3件のみ表示)
const expandedGroups = ref(new Set<string>());

const dataMap = reactive(new Map());
tabs.forEach(t => dataMap.set(t, generateItems(itemCount.value)));

// 1. フィルタリング後の生データ
const filteredRawItems = computed(() => {
  const baseData = dataMap.get(tab.value) || [];
  if (!searchQuery.value) return baseData;
  return baseData.filter(i => i.name.toLowerCase().includes(searchQuery.value.toLowerCase()));
});

// 2. グループヘッダーを注入し、展開状態に応じて表示件数を制御するリスト
const processedItems = computed(() => {
  const raw = filteredRawItems.value;
  const result: any[] = [];
  const groupSize = 10;

  for (let i = 0; i < raw.length; i += groupSize) {
    const groupIndex = Math.floor(i / groupSize) + 1;
    const groupId = `${tab.value}-group-${groupIndex}`;
    const groupItems = raw.slice(i, i + groupSize);
    const isExpanded = expandedGroups.value.has(groupId);

    // グループヘッダー行を追加
    result.push({
      id: groupId,
      isHeader: true,
      name: `GROUP ${groupIndex}`,
      totalInGroup: groupItems.length,
      isExpanded
    });

    // 展開状態に応じて表示するアイテムを決定
    const visibleInGroup = isExpanded 
      ? groupItems 
      : groupItems.slice(0, INITIAL_VISIBLE_COUNT);
    
    result.push(...visibleInGroup);
  }
  return result;
});

const isVirtualEnabled = computed(() => processedItems.value.length >= VIRTUAL_THRESHOLD);

// --- 仮想スクロールロジック ---
const estimatedRowHeight = 48;
const tableBodyRef = ref<HTMLElement | null>(null);
const stickyAnchorRef = ref<HTMLElement | null>(null);

const scrollTop = ref(0);
const viewportHeight = ref(0);
const tableOffsetTop = ref(0);
const stickyHeaderHeight = ref(0);

const updateMetrics = () => {
  scrollTop.value = window.scrollY;
  viewportHeight.value = window.innerHeight;
  if (tableBodyRef.value) {
    const rect = tableBodyRef.value.getBoundingClientRect();
    tableOffsetTop.value = rect.top + window.scrollY;
  }
  if (stickyAnchorRef.value) {
    stickyHeaderHeight.value = stickyAnchorRef.value.offsetHeight;
  }
};

onMounted(() => {
  updateMetrics();
  window.addEventListener('scroll', updateMetrics, { passive: true });
  window.addEventListener('resize', updateMetrics, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', updateMetrics);
  window.removeEventListener('resize', updateMetrics);
});

const startIndex = computed(() => {
  const effectiveScrollTop = Math.max(0, scrollTop.value + stickyHeaderHeight.value - tableOffsetTop.value);
  return Math.floor(effectiveScrollTop / estimatedRowHeight);
});

const visibleCount = computed(() => Math.ceil(viewportHeight.value / estimatedRowHeight));

const visibleItems = computed(() => {
  const start = Math.max(0, startIndex.value - 5);
  const end = start + visibleCount.value + 15;
  return processedItems.value.slice(start, end);
});

const offsetTop = computed(() => {
  const start = Math.max(0, startIndex.value - 5);
  return start * estimatedRowHeight;
});

const totalHeight = computed(() => processedItems.value.length * estimatedRowHeight);

const refreshData = async () => {
  dataMap.set(tab.value, generateItems(itemCount.value));
  expandedGroups.value.clear();
  await nextTick();
  updateMetrics();
};

const setItemCount = (count: number) => {
  itemCount.value = count;
  refreshData();
};

const toggleGroup = (groupId: string) => {
  if (expandedGroups.value.has(groupId)) {
    expandedGroups.value.delete(groupId);
  } else {
    expandedGroups.value.add(groupId);
  }
  nextTick(updateMetrics);
};

const handleAction = (type: string, item: any) => {
  alert(`${type} action for: ${item.name}`);
};
</script>

<template>
  <v-app>
    <v-main>
      <v-container fluid class="pa-0">
        <!-- HEADER FORM -->
        <v-sheet class="pa-4 bg-grey-lighten-4 border-b">
          <v-row dense align="center">
            <v-col cols="12" class="d-flex align-center justify-space-between flex-wrap gap-2">
              <h2 class="text-h6">Partial Expansion Table</h2>
              <div class="d-flex gap-2 align-center">
                <v-btn size="small" variant="tonal" color="blue" @click="setItemCount(500)">500件 (通常)</v-btn>
                <v-btn size="small" variant="tonal" color="orange" @click="setItemCount(5000)">5000件 (仮想)</v-btn>
                <v-chip :color="isVirtualEnabled ? 'orange' : 'blue'" size="small">
                  Mode: {{ isVirtualEnabled ? 'Virtual' : 'Standard' }}
                </v-chip>
              </div>
            </v-col>
            <v-col cols="12">
              <p class="text-caption text-blue-darken-2">
                ※ 各グループは初期状態で {{ INITIAL_VISIBLE_COUNT }} 件のみ表示されています。ヘッダーをクリックすると全件展開されます。
              </p>
            </v-col>
          </v-row>
        </v-sheet>

        <!-- Sticky Header -->
        <div ref="stickyAnchorRef" class="sticky-container">
          <v-tabs v-model="tab" bg-color="primary" color="white" density="compact">
            <v-tab v-for="t in tabs" :key="t" :value="t">{{ t }}</v-tab>
          </v-tabs>
          <div class="custom-table-header">
            <div v-for="h in headers" :key="h.key" class="header-cell" :style="{ width: h.key === 'description' ? 'auto' : '150px', flex: h.key === 'description' ? 1 : 'none' }">
              {{ h.title }}
            </div>
          </div>
        </div>

        <!-- Table Body -->
        <div 
          ref="tableBodyRef" 
          class="table-body-container"
          :class="{ 'is-virtual': isVirtualEnabled }"
          :style="isVirtualEnabled ? { height: totalHeight + 'px' } : {}"
        >
          <!-- VIRTUAL MODE -->
          <div 
            v-if="isVirtualEnabled" 
            class="virtual-items-wrapper"
            :style="{ transform: `translateY(${offsetTop}px)` }"
          >
            <template v-for="item in visibleItems" :key="item.id">
              <!-- GROUP HEADER -->
              <div v-if="item.isHeader" class="group-header-row" @click="toggleGroup(item.id)">
                <v-icon :icon="item.isExpanded ? 'mdi-chevron-up' : 'mdi-chevron-down'" class="mr-2" />
                <span class="font-weight-bold">{{ item.name }}</span>
                <v-chip size="x-small" variant="outlined" class="ml-2" color="primary">
                  {{ item.isExpanded ? 'Showing All' : `Showing ${INITIAL_VISIBLE_COUNT} of ${item.totalInGroup}` }}
                </v-chip>
              </div>
              <!-- DATA ROW -->
              <div v-else class="table-row flexible-row">
                <div class="body-cell" style="width: 150px;">{{ item.id }}</div>
                <div class="body-cell" style="width: 150px;">{{ item.name }}</div>
                <div class="body-cell" style="width: 150px;">{{ item.email }}</div>
                <div class="body-cell" style="width: 150px;">{{ item.role }}</div>
                <div class="body-cell" style="width: 150px;">{{ item.lastLogin }}</div>
                <div class="body-cell" style="width: 150px;"><v-chip size="x-small">{{ item.status }}</v-chip></div>
                <div class="body-cell d-flex align-center gap-1" style="width: 150px;">
                  <v-btn v-if="item.id % 5 === 0" size="x-small" color="primary" variant="outlined" @click.stop="handleAction('Edit', item)">Edit</v-btn>
                </div>
                <div class="body-cell description-cell wrap-text">{{ item.description }}</div>
              </div>
            </template>
          </div>

          <!-- STANDARD MODE -->
          <template v-else>
            <template v-for="item in processedItems" :key="item.id">
              <div v-if="item.isHeader" class="group-header-row" @click="toggleGroup(item.id)">
                <v-icon :icon="item.isExpanded ? 'mdi-chevron-up' : 'mdi-chevron-down'" class="mr-2" />
                <span class="font-weight-bold">{{ item.name }}</span>
                <v-chip size="x-small" variant="outlined" class="ml-2" color="primary">
                  {{ item.isExpanded ? 'Showing All' : `Showing ${INITIAL_VISIBLE_COUNT} of ${item.totalInGroup}` }}
                </v-chip>
              </div>
              <div v-else class="table-row flexible-row">
                <div class="body-cell" style="width: 150px;">{{ item.id }}</div>
                <div class="body-cell" style="width: 150px;">{{ item.name }}</div>
                <div class="body-cell" style="width: 150px;">{{ item.email }}</div>
                <div class="body-cell" style="width: 150px;">{{ item.role }}</div>
                <div class="body-cell" style="width: 150px;">{{ item.lastLogin }}</div>
                <div class="body-cell" style="width: 150px;"><v-chip size="x-small">{{ item.status }}</v-chip></div>
                <div class="body-cell d-flex align-center gap-1" style="width: 150px;">
                  <v-btn v-if="item.id % 5 === 0" size="x-small" color="primary" variant="outlined" @click.stop="handleAction('Edit', item)">Edit</v-btn>
                </div>
                <div class="body-cell description-cell wrap-text">{{ item.description }}</div>
              </div>
            </template>
          </template>
        </div>

        <div v-if="processedItems.length === 0" class="pa-10 text-center text-grey">No items found.</div>
      </v-container>
    </v-main>
  </v-app>
</template>

<style scoped>
.sticky-container {
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.custom-table-header {
  display: flex;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  font-weight: bold;
  font-size: 0.875rem;
  color: rgba(0, 0, 0, 0.6);
}

.header-cell {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  white-space: nowrap;
}

.table-body-container {
  width: 100%;
  background: white;
}

.table-body-container.is-virtual {
  position: relative;
}

.virtual-items-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}

.table-row, .group-header-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f0f0f0;
  background: white;
  min-height: 48px;
}

.group-header-row {
  background-color: #f9f9f9;
  padding: 0 16px;
  cursor: pointer;
  user-select: none;
  z-index: 1;
}

.group-header-row:hover {
  background-color: #f0f0f0;
}

.table-row:hover {
  background-color: #f5f5f5;
}

.body-cell {
  padding: 8px 16px;
  font-size: 0.875rem;
}

.description-cell {
  flex: 1;
}

.wrap-text {
  white-space: normal !important;
  word-wrap: break-word;
  overflow: visible;
  line-height: 1.4;
}

.gap-1 { gap: 4px; }
.gap-2 { gap: 8px; }
</style>
