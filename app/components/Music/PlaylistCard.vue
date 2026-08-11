<template>
  <div class="playlist-card" @click="open">
    <div class="card-cover-wrap">
      <img
        v-if="playlist.coverImgUrl || playlist.cover"
        :src="convertToHttps(playlist.coverImgUrl || playlist.cover)"
        alt=""
        class="card-cover"
        referrerpolicy="no-referrer"
        loading="lazy"
        @error="coverError = true"
      >
      <div v-else class="card-cover card-cover-fallback">
        <Icon name="list-music" :size="28" />
      </div>

      <!-- 播放数 -->
      <span v-if="playCount" class="play-count">
        <Icon name="play" :size="12" />
        {{ formatPlayCount(playCount) }}
      </span>

      <!-- 悬停播放按钮 -->
      <button class="card-play" @click.stop="quickPlay">
        <Icon name="play" :size="20" />
      </button>
    </div>

    <div class="card-name" :title="playlist.name">{{ playlist.name }}</div>
    <div v-if="subtitle" class="card-subtitle">{{ subtitle }}</div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import Icon from '~/components/UI/Icon.vue'
import { convertToHttps } from '~/utils/url'

const props = defineProps({
  playlist: {
    type: Object,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['open', 'quick-play'])

const coverError = ref(false)

const playCount = computed(() => props.playlist.playCount || props.playlist.playcount || 0)

const open = () => emit('open', props.playlist)
const quickPlay = () => emit('quick-play', props.playlist)

const formatPlayCount = (count) => {
  if (count >= 100000000) return `${(count / 100000000).toFixed(1)}亿`
  if (count >= 10000) return `${(count / 10000).toFixed(1)}万`
  return String(count)
}
</script>

<style scoped>
.playlist-card {
  cursor: pointer;
  min-width: 0;
}

.card-cover-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 6px 24px var(--overlay-15);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.playlist-card:hover .card-cover-wrap {
  transform: translateY(-4px);
  box-shadow: 0 14px 40px var(--overlay-25);
}

.card-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.card-cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(140deg, var(--bg-tertiary, #2a2f3a), var(--bg-secondary, #1a1d26));
  color: var(--text-tertiary);
}

.play-count {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(6px);
  padding: 3px 8px;
  border-radius: 999px;
}

.card-play {
  position: absolute;
  right: 10px;
  bottom: 10px;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transform: translateY(8px);
  transition: all 0.25s ease;
  box-shadow: 0 6px 20px var(--primary-40);
}

.playlist-card:hover .card-play {
  opacity: 1;
  transform: translateY(0);
}

.card-play:hover {
  background: var(--primary-hover);
  transform: translateY(0) scale(1.08);
}

.card-name {
  margin-top: 10px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.card-subtitle {
  margin-top: 2px;
  font-size: 12px;
  color: var(--text-tertiary);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
