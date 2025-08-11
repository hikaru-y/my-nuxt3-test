<script setup lang="ts">
const span = useTemplateRef('span');
function handleMouseOver(evt: MouseEvent) {
  const target = evt.target as HTMLElement;
  const parent = target.parentElement as HTMLElement;
  const targetComputedStyle = getComputedStyle(target);
  const parentComputedStyle = getComputedStyle(parent);
  console.log(target.tagName, target.scrollWidth, target.offsetWidth, target.clientWidth);
  console.log(parent.tagName, parent.scrollWidth, parent.offsetWidth, parent.clientWidth);
  console.log(targetComputedStyle.width, parentComputedStyle.width);

  console.log(parent.getBoundingClientRect());
  console.log(target.getBoundingClientRect());
  const allowedWidth = parent.getBoundingClientRect().width - parseFloat(parentComputedStyle.paddingLeft) - parseFloat(parentComputedStyle.paddingRight) - parseFloat(parentComputedStyle.borderLeftWidth) - parseFloat(parentComputedStyle.borderRightWidth);
  console.log('is truncated: ', target.getBoundingClientRect().width > allowedWidth);
}
</script>

<template>
  <slot
    ref="span"
    :handle-mouse-over="handleMouseOver"
    @mouseover="handleMouseOver"
  />
</template>
