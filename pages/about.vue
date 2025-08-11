<script setup lang="ts">
definePageMeta({
  middleware: [
    function (to, from) {
      console.log('@@@@@', from, to);
      // Custom inline middleware
    },
    'auth',
  ],
});
</script>

<template>
  <section>
    <p>This page will be displayed at the /about route.</p>
  </section>
</template>
