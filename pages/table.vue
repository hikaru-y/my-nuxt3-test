<script setup lang="ts">
const items = ref([
  { name: 'Item 1', value: '1' },
  { name: 'Item 2', value: '11' },
  { name: 'Item 3', value: '111' },
  { name: 'Item 4', value: '1111' },
  { name: 'Item 5', value: '11111' },
  { name: 'Item 6', value: '111111' },
  { name: 'Item 7', value: '1111111' },
  { name: 'Item 8', value: '11111111' },
  { name: 'Item 9', value: '111111111' },
  { name: 'Item 10', value: '1111111111' },
  { name: 'Item 11', value: '11111111111' },
  { name: 'Item 12', value: '111111111111' },
  { name: 'Item 13', value: '1111111111111' },
  { name: 'Item 14', value: '11111111111111' },
  { name: 'Item 15', value: '111111111111111' },
  { name: 'Item 16', value: '1111111111111111' },
  { name: 'Item 17', value: '11111111111111111' },
  { name: 'Item 18', value: '111111111111111111' },
  { name: 'Item 19', value: '1111111111111111111' },
  { name: 'Item 20', value: '11111111111111111111' }]);
const headers = ref([
  { title: 'name', key: 'name' },
  { title: 'value', key: 'value' },
]);
</script>

<template>
  <v-data-table
    :items="items"
    :headers="headers"
  >
    <template #item.value="{ item }">
      <TooltipIfTruncated>
        <template #default="{ handleMouseOver }">
          <span
            class="text-blue"
            @mouseover="handleMouseOver"
          >{{ item.value }}</span>
        </template>
      </TooltipIfTruncated>
    </template>
  </v-data-table>
</template>

<style lang="scss" scoped>
.v-data-table {
  max-width: 200px;
  :deep(td) {
    max-width: 40.5px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: red !important;
  }

}
</style>
