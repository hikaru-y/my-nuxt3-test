<script setup lang="ts">
const { generateItems } = useMockData();

const itemCount = ref(5000);
const items = ref(generateItems(itemCount.value));

const containerHeight = 600;
const rowHeight = 50;
const visibleCount = Math.ceil(containerHeight / rowHeight);

const scrollTop = ref(0);
const startIndex = computed(() => Math.floor(scrollTop.value / rowHeight));
const endIndex = computed(() => startIndex.value + visibleCount + 2); // +2 for buffer

const visibleItems = computed(() => {
  return items.value.slice(startIndex.value, endIndex.value).map((item, index) => ({
    ...item,
    top: (startIndex.value + index) * rowHeight,
  }));
});

const totalHeight = computed(() => items.value.length * rowHeight);

const handleScroll = (e: Event) => {
  scrollTop.value = (e.target as HTMLElement).scrollTop;
};

const refreshData = () => {
  items.value = generateItems(itemCount.value);
};
</script>

<template>
  <v-container fluid>
    <h1>Virtual Scroll Lab - Custom Implementation</h1>
    
    <v-row class="mb-4" align="center">
      <v-col cols="12" sm="4">
        <v-text-field
          v-model.number="itemCount"
          label="Item Count"
          type="number"
          hide-details
        />
      </v-col>
      <v-col cols="12" sm="4">
        <v-btn color="primary" @click="refreshData">Generate Data</v-btn>
      </v-col>
    </v-row>

    <div 
      class="scroll-container" 
      :style="{ height: containerHeight + 'px' }"
      @scroll="handleScroll"
    >
      <div class="spacer" :style="{ height: totalHeight + 'px' }">
        <div 
          v-for="item in visibleItems" 
          :key="item.id"
          class="row-item"
          :style="{ height: rowHeight + 'px', transform: `translateY(${item.top}px)` }"
        >
          <div class="cell id">{{ item.id }}</div>
          <div class="cell name">{{ item.name }}</div>
          <div class="cell email">{{ item.email }}</div>
          <div class="cell status">{{ item.status }}</div>
        </div>
      </div>
    </div>
  </v-container>
</template>

<style scoped>
.scroll-container {
  overflow-y: auto;
  position: relative;
  border: 1px solid #ccc;
  background: white;
}

.spacer {
  width: 100%;
  position: relative;
}

.row-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #eee;
  padding: 0 16px;
  box-sizing: border-box;
}

.cell {
  padding: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.id { width: 60px; }
.name { width: 150px; }
.email { flex: 1; }
.status { width: 100px; }

.row-item:hover {
  background-color: #f5f5f5;
}
</style>
