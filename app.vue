<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import type { RouteLocationNormalized, NavigationGuardNext } from 'vue-router';
import { useRouter } from 'vue-router';

// 前画面のpositionを退避させるための変数（beforeEach時に使用する。）
const currentPosition = ref<number>(0);

useRouter().afterEach((to: RouteLocationNormalized, from: RouteLocationNormalized) => {
  // positionを退避する
  const { position } = window.history.state;
  currentPosition.value = position;
});

useRouter().beforeEach((to: RouteLocationNormalized, from: RouteLocationNormalized, next: NavigationGuardNext) => {
  // 前画面のpositionと現在の画面のpositionを比較すると、
  // 戻る or 進む(遷移含む)が分かる。
  const { position } = window.history.state;
  const transitionName = (position < currentPosition.value) ? 'backward' : 'forward';
  console.log('@@@@@@@@@@@@@@@@@@@@', transitionName);

  next();
});
</script>
