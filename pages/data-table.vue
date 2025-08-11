<script setup lang="ts">
import { cloneDeep } from 'lodash-es';

const tab = ref('tab1');
const tabs = [
  'tab1',
  'tab2',
  'tab3',
  'tab4',
  'tab5',
];
const headers = [
  { title: 'type', value: 'type' },
  { title: 'name', value: 'name' },
  { title: '書類', value: 'docId' },
  { title: 'masterId', value: 'masterId' },
  { title: 'parentId', value: 'parentId' },
  { title: 'depth', value: 'depth' },
  { title: 'rootId', value: 'rootId' },
  { title: 'groupedDocs', value: 'groupedDocs' },
  { title: 'docId', value: 'docId' },
];

const masterItems = [
  { tabType: 'tab1', type: 'Type1', name: 'Item 1', masterId: 11, parentId: null },
  { tabType: 'tab1', type: 'Type2', name: 'Item 2', masterId: 12, parentId: null },
  { tabType: 'tab1', type: 'Type2', name: '親', masterId: 13, parentId: null },
  { tabType: 'tab1', type: 'Type2', name: '子', masterId: 14, parentId: 13 },
  { tabType: 'tab1', type: 'Type2', name: '孫', masterId: 15, parentId: 14 },
  { tabType: 'tab2', type: 'Type1', name: 'Item 1', masterId: 21, parentId: null },
  { tabType: 'tab2', type: 'Type2', name: 'Item 2', masterId: 22, parentId: null },
];

const transactionItems = [
  { tabType: 'tab1', type: 'Type1', name: 'Item 1', docId: '12345678', masterId: 11, groupId: 1 },
  { tabType: 'tab1', type: 'Type2', name: 'Item 2', docId: '12@mail.jp', masterId: 12, groupId: 2 },
  { tabType: 'tab1', type: 'Type2', name: '親', docId: '13@mail.jp', masterId: 13, groupId: 3 },
  { tabType: 'tab1', type: 'Type2', name: '子', docId: '14@mail.jp', masterId: 14, parentId: 13, groupId: 3 },
  { tabType: 'tab1', type: 'Type2', name: '孫', docId: '15@mail.jp', masterId: 15, parentId: 14, groupId: 3 },
  { tabType: 'tab1', type: 'Type2', name: '子222', docId: '子222', masterId: 14, parentId: 13, groupId: 4 },
  { tabType: 'tab1', type: 'Type2', name: '孫222', docId: '孫222', masterId: 15, parentId: 14, groupId: 4 },
  { tabType: 'tab2', type: 'Type1', name: 'Item 1', docId: '21@mail.jp', masterId: 21, groupId: 4 },
  { tabType: 'tab2', type: 'Type2', name: 'Item 2', docId: '22@mail.jp', masterId: 22, groupId: 5 },
];

const appendToParentRecursively = (masterItems, parentId, newItem, depth = 0, rootId = undefined) => {
  for (const item of masterItems) {
    if (item.masterId === parentId) {
      console.log(`Appending to parent: ${item.name} (ID: ${item.masterId})`);
      item.children = item.children || [];
      item.children.push({ ...newItem, depth: depth + 1, rootId: rootId ?? item.masterId });
      return true;
    }
    if (item.children && appendToParentRecursively(item.children, parentId, newItem, ++depth, rootId || item.masterId)) {
      return true;
    }
  }
  return false;
};

const getRootId = (item) => {
  if (item.rootId) {
    return item.rootId;
  }
  if (item.parentId) {
    const parentItem = masterItems.find(i => i.masterId === item.parentId);
    return parentItem ? getRootId(parentItem) : undefined;
  }
  return item.masterId;
};

const genRootIdMap = (masterItems) => {
  const map = new Map();
  masterItems.forEach((item) => {
    map.set(item.masterId, getRootId(item));
  });
  return map;
};

const rootIdMap = genRootIdMap(masterItems);

const hierarchicalMasterItems = (masterItems) => {
  const cloned = cloneDeep(masterItems);
  for (const item of cloned) {
    if (item.parentId) {
      appendToParentRecursively(cloned, item.parentId, { ...item, rowProps: { class: 'text-blue' } });
    }
  }
  const map = new Map();
  cloned.forEach((item) => {
    if (!item.parentId) {
      map.set(item.masterId, { ...item, master: { ...item }, groupedDocs: new Map() });
    }
  });
  return map;
};

console.log('Hierarchical Items:', hierarchicalMasterItems(masterItems));

const replaceItemWithTransactionItemInPlaceRecursively = (item, transactionItem) => {
  if (item.masterId === transactionItem.masterId) {
    Object.assign(item, transactionItem);
    return true;
  }
  if (item.children) {
    for (const child of item.children) {
      if (replaceItemWithTransactionItemInPlaceRecursively(child, transactionItem)) {
        return true;
      }
    }
  }
  return false;
};

const insertTransactionItemsIntoHierarchicalMasterItems = (masterItems, transactionItems) => {
  const hierarchicalItems = hierarchicalMasterItems(cloneDeep(masterItems));
  console.log('Hierarchical Items before transaction items:', hierarchicalItems);
  transactionItems.forEach((item) => {
    const rootId = rootIdMap.get(item.masterId);
    if (rootId) {
      const groupedDocsMap = hierarchicalItems.get(rootId).groupedDocs;
      const rootItemTree = groupedDocsMap.get(item.groupId) || cloneDeep(hierarchicalItems.get(rootId).master);
      replaceItemWithTransactionItemInPlaceRecursively(rootItemTree, item);
      console.log('@@', rootItemTree);
      hierarchicalItems.get(rootId).groupedDocs = groupedDocsMap.set(item.groupId, rootItemTree);
    }
  });
  return hierarchicalItems;
};

console.log('Hierarchical Items with Transaction Items:', insertTransactionItemsIntoHierarchicalMasterItems(masterItems, transactionItems));

const flattenChildrenRecursively = (items) => {
  const flatItems = [];
  const { children, ...rest } = items;
  flatItems.push(rest);
  if (children) {
    children.forEach((child) => {
      flatItems.push(...flattenChildrenRecursively(child));
    });
  }
  return flatItems;
};

const flatItems = (masterItems, transactionItems) => {
  const hierarchicalItems = insertTransactionItemsIntoHierarchicalMasterItems(masterItems, transactionItems);
  const flatItems = [];
  hierarchicalItems.forEach((item) => {
    flatItems.push(...flattenChildrenRecursively(item.master));
    item.groupedDocs.forEach((doc, groupId) => {
      flatItems.push(...flattenChildrenRecursively(doc));
    });
  });
  console.log('Flat Items:', flatItems);
  return flatItems;
};

// const appendToParentRecursively = (items, parentId, newItem, depth = 0, rootId = undefined) => {
//   for (const item of items) {
//     if (item.masterId === parentId) {
//       console.log(`Appending to parent: ${item.name} (ID: ${item.masterId})`);
//       item.children = item.children || [];
//       item.children.push({ ...newItem, depth: depth + 1, rootId: rootId ?? item.masterId });
//       return true;
//     }
//     if (item.children && appendToParentRecursively(item.children, parentId, newItem, ++depth, rootId || item.masterId)) {
//       return true;
//     }
//   }
//   return false;
// };

// const flattenChildren = (items) => {
//   const flatItems = [];
//   items.forEach((item) => {
//     flatItems.push(item);
//     if (item.children) {
//       flatItems.push(...flattenChildren(item.children));
//     }
//   });
//   return flatItems;
// };

const tableItemsMap = () => {
  const groupedByTabType = Map.groupBy(flatItems(masterItems, transactionItems), ({ tabType }) => tabType);
  groupedByTabType.forEach((items, tabType) => {
    const groupedByType = Map.groupBy(items, ({ type }) => type);
    const typeItems = [];
    groupedByType.forEach((groupedItems, type) => {
      typeItems.push({ type, name: type, onClick: () => console.log(`Clicked on type: ${type}`), rowProps: { class: 'text-red' } });
      typeItems.push(...groupedItems);
    });
    groupedByTabType.set(tabType, typeItems);
  });
  return groupedByTabType;
};

const tabsItems = tableItemsMap();

// const groupByTabType = computed(() => {
//   const grouped = Map.groupBy(masterItems.value, ({ tabType }) => tabType);
//   const itemsMap = new Map<string, any[]>();
//   grouped.forEach((items, key) => {
//     const itemsByType: Array<any> = [];
//     Map.groupBy(items, ({ type }) => type).forEach((groupedItems, type) => {
//       itemsByType.push({ name: type, onClick: () => console.log(`Clicked on type: ${type}`), rowProps: { class: 'text-red' } });
//       groupedItems.forEach((item) => {
//         // const newItem = { ...item };
//         if (item.parentId) {
//           // newItem['rowProps'] = { class: 'text-blue' };
//           appendToParentRecursively(itemsByType, item.parentId, { ...item, rowProps: { class: 'text-blue' } });
//         }
//         else {
//           itemsByType.push({ ...item, rootId: item.masterId });
//         }
//       });
//     });
//     console.log(`Grouped items for tab ${key}:`, itemsByType);
//     itemsMap.set(key, flattenChildren(itemsByType));
//   });
//   return itemsMap;
// });
</script>

<template>
  <v-container>
    <v-tabs
      v-model="tab"
      class="data-table-tabs"
      color="primary"
      background-color="grey lighten-4"
    >
      <v-tab
        v-for="t in tabs"
        :key="t"
        :value="t"
      >
        {{ t }}
      </v-tab>
    </v-tabs>

    <v-data-table
      :headers="headers"
      :items="tabsItems.get(tab) || []"
      class="elevation-1"
      :cell-props="item => item.item.rowProps"
      @click:row="(e, item) => item.item.onClick?.()"
    >
      <template #top>
        <v-toolbar flat>
          <v-toolbar-title>Data Table</v-toolbar-title>
          <v-spacer />
          <v-btn
            color="primary"
          >
            Add Item@
          </v-btn>
        </v-toolbar>
      </template>
    </v-data-table>
  </v-container>
</template>
