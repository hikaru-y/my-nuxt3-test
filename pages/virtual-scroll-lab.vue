<script setup lang="ts">
const { generateItems, headers } = useMockData();

const itemCount = ref(5000);
const items = ref(generateItems(itemCount.value));

const refreshData = () => {
  items.value = generateItems(itemCount.value);
};

const mode = ref<'virtual' | 'regular'>('virtual');
</script>

<template>
  <v-container fluid>
    <h1>Virtual Scroll Lab - Vuetify 3</h1>
    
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
      <v-col cols="12" sm="4">
        <v-radio-group v-model="mode" inline hide-details>
          <v-radio label="Virtual" value="virtual" />
          <v-radio label="Regular" value="regular" />
        </v-radio-group>
      </v-col>
    </v-row>

    <div v-if="mode === 'virtual'" class="table-container">
      <h3>v-data-table-virtual</h3>
      <v-data-table-virtual
        :headers="headers"
        :items="items"
        height="600"
        fixed-header
        hover
      >
        <template #item.status="{ item }">
          <v-chip
            :color="item.status === 'Active' ? 'success' : item.status === 'Inactive' ? 'error' : 'warning'"
            size="small"
          >
            {{ item.status }}
          </v-chip>
        </template>
      </v-data-table-virtual>
    </div>

    <div v-else class="table-container">
      <h3>v-data-table (Standard)</h3>
      <p class="text-warning">Warning: 5000+ items might freeze the browser without pagination!</p>
      <v-data-table
        :headers="headers"
        :items="items"
        height="600"
        fixed-header
        hover
      >
        <template #item.status="{ item }">
          <v-chip
            :color="item.status === 'Active' ? 'success' : item.status === 'Inactive' ? 'error' : 'warning'"
            size="small"
          >
            {{ item.status }}
          </v-chip>
        </template>
      </v-data-table>
    </div>
  </v-container>
</template>

<style scoped>
.table-container {
  border: 1px solid #ccc;
  padding: 16px;
  border-radius: 8px;
}
</style>
