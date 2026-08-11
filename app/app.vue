<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
import { useAudioPlayer } from '~/composables/useAudioPlayer'

// 服务端预热：初始化全局播放器单例
if (import.meta.server) {
  useAudioPlayer()
}
</script>

<style>
html {
  background: var(--bg-primary);
}

body {
  margin: 0;
}
</style>
