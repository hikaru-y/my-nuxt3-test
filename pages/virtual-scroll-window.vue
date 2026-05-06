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

// --- 状態管理 ---
const tab = ref('Tab 1');
const tabs = ['Tab 1', 'Tab 2', 'Tab 3'];
const searchQuery = ref('');
const itemCount = ref(5000);

const dataMap = reactive(new Map());
tabs.forEach(t => dataMap.set(t, generateItems(itemCount.value)));

const items = computed(() => {
  const baseData = dataMap.get(tab.value) || [];
  if (!searchQuery.value) return baseData;
  return baseData.filter(i => i.name.toLowerCase().includes(searchQuery.value.toLowerCase()));
});

const isVirtualEnabled = computed(() => items.value.length >= VIRTUAL_THRESHOLD);

// --- 仮想スクロールロジック (可変行高対応) ---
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
  return items.value.slice(start, end);
});

const offsetTop = computed(() => {
  const start = Math.max(0, startIndex.value - 5);
  return start * estimatedRowHeight;
});

const totalHeight = computed(() => items.value.length * estimatedRowHeight);

const refreshData = async () => {
  dataMap.set(tab.value, generateItems(itemCount.value));
  await nextTick();
  updateMetrics();
};

const setItemCount = (count: number) => {
  itemCount.value = count;
  refreshData();
};

const handleAction = (type: string, item: any) => {
  alert(`${type} action for: ${item.name}`);
};
</script>

<template>
  <v-app>
    <v-main>
      <v-container
        fluid
        class="pa-0"
      >
        <!-- 1. 超大規模な検索フォーム (MEGA FORM 復元) -->
        <v-sheet class="pa-4 bg-grey-lighten-4 border-b">
          <v-row dense>
            <v-col
              cols="12"
              class="d-flex align-center justify-space-between flex-wrap gap-2"
            >
              <h2 class="text-h6">
                Mega Table (Flexible Height & Mega Form)
              </h2>
              <div class="d-flex gap-2 align-center">
                <v-btn
                  size="small"
                  variant="tonal"
                  color="blue"
                  @click="setItemCount(500)"
                >
                  500件 (通常)
                </v-btn>
                <v-btn
                  size="small"
                  variant="tonal"
                  color="orange"
                  @click="setItemCount(5000)"
                >
                  5000件 (仮想)
                </v-btn>
                <v-chip
                  :color="isVirtualEnabled ? 'orange' : 'blue'"
                  size="small"
                  variant="flat"
                >
                  {{ isVirtualEnabled ? 'Virtual ON' : 'Standard ON' }}
                </v-chip>
              </div>
            </v-col>

            <!-- Section A: Basic -->
            <v-col cols="12">
              <div class="text-caption font-weight-bold text-grey">
                BASIC INFO
              </div>
            </v-col>
            <v-col
              cols="12"
              sm="4"
            >
              <v-text-field
                v-model="searchQuery"
                label="Keyword Search"
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
                prepend-inner-icon="mdi-magnify"
              />
            </v-col>
            <v-col
              cols="12"
              sm="4"
            >
              <v-select
                label="Category"
                :items="['All', 'Internal', 'External']"
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              />
            </v-col>
            <v-col
              cols="12"
              sm="4"
            >
              <v-select
                label="Priority"
                :items="['High', 'Medium', 'Low']"
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              />
            </v-col>

            <!-- Section B: Organization -->
            <v-col
              cols="12"
              class="mt-2"
            >
              <div class="text-caption font-weight-bold text-grey">
                ORGANIZATION
              </div>
            </v-col>
            <v-col
              cols="12"
              sm="3"
            >
              <v-select
                label="Department"
                :items="['Sales', 'Engineering', 'HR']"
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              />
            </v-col>
            <v-col
              cols="12"
              sm="3"
            >
              <v-autocomplete
                label="Office"
                :items="['Tokyo', 'Osaka', 'NY']"
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                label="Project Name"
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              />
            </v-col>

            <!-- Section C: Dates -->
            <v-col
              cols="12"
              class="mt-2"
            >
              <div class="text-caption font-weight-bold text-grey">
                DATES
              </div>
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                label="Start Date"
                type="date"
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                label="End Date"
                type="date"
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              />
            </v-col>

            <!-- Row Actions -->
            <v-col
              cols="12"
              class="d-flex justify-end pt-4 gap-2 border-t mt-2"
            >
              <v-btn
                variant="outlined"
                color="grey"
                size="small"
              >
                Reset
              </v-btn>
              <v-btn
                color="primary"
                size="small"
                @click="refreshData"
              >
                Apply Filters
              </v-btn>
            </v-col>
          </v-row>
        </v-sheet>

        <!-- 2. Sticky Header -->
        <div
          ref="stickyAnchorRef"
          class="sticky-container"
        >
          <v-tabs
            v-model="tab"
            bg-color="primary"
            color="white"
            density="compact"
          >
            <v-tab
              v-for="t in tabs"
              :key="t"
              :value="t"
            >
              {{ t }}
            </v-tab>
          </v-tabs>
          <div class="custom-table-header">
            <div
              v-for="h in headers"
              :key="h.key"
              class="header-cell"
              :style="{ width: h.key === 'description' ? 'auto' : '150px', flex: h.key === 'description' ? 1 : 'none' }"
            >
              {{ h.title }}
            </div>
          </div>
        </div>

        <!-- 3. Table Body (Hybrid & Flexible Height) -->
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
            <div
              v-for="item in visibleItems"
              :key="'v-' + item.id"
              class="table-row flexible-row"
            >
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.id }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.name }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.email }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.role }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.lastLogin }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                <v-chip
                  size="x-small"
                  :color="item.status === 'Active' ? 'success' : 'grey'"
                >
                  {{ item.status }}
                </v-chip>
              </div>
              <div
                class="body-cell d-flex align-center gap-1"
                style="width: 150px;"
              >
                <v-btn
                  v-if="item.id % 5 === 0"
                  size="x-small"
                  color="primary"
                  variant="outlined"
                  @click.stop="handleAction('Edit', item)"
                >
                  Edit
                </v-btn>
              </div>
              <div class="body-cell description-cell wrap-text">
                {{ item.description }}
              </div>
            </div>
          </div>

          <!-- STANDARD MODE -->
          <template v-else>
            <div
              v-for="item in items"
              :key="'s-' + item.id"
              class="table-row flexible-row"
            >
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.id }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.name }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.email }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.role }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                {{ item.lastLogin }}
              </div>
              <div
                class="body-cell"
                style="width: 150px;"
              >
                <v-chip
                  size="x-small"
                  :color="item.status === 'Active' ? 'success' : 'grey'"
                >
                  {{ item.status }}
                </v-chip>
              </div>
              <div
                class="body-cell d-flex align-center gap-1"
                style="width: 150px;"
              >
                <v-btn
                  v-if="item.id % 5 === 0"
                  size="x-small"
                  color="primary"
                  variant="outlined"
                  @click.stop="handleAction('Edit', item)"
                >
                  Edit
                </v-btn>
              </div>
              <div class="body-cell description-cell wrap-text">
                {{ item.description }}
              </div>
            </div>
          </template>
        </div>

        <div
          v-if="items.length === 0"
          class="pa-10 text-center text-grey"
        >
          No items found.
        </div>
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

.table-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f0f0f0;
  background: white;
  min-height: 48px;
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
