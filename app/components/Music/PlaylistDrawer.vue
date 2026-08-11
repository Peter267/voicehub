<template>
  <div class="drawer-overlay" @click.self="$emit('close')">
    <div class="playlist-drawer">
      <div class="drawer-header">
        <h3 class="drawer-title">
          {{ locale.queue }}
          <span class="drawer-count">{{ playlist.length }}</span>
        </h3>
        <button class="drawer-close" @click="$emit('close')">
          <Icon name="x" :size="18" />
        </button>
      </div>

      <div v-if="playlist.length === 0" class="drawer-empty">
        <Icon name="music" :size="40" style="opacity: 0.3" />
        <p>{{ locale.emptyQueue }}</p>
      </div>

      <div v-else class="drawer-list">
        <button
          v-for="(item, index) in playlist"
          :key="index"
          class="queue-item"
          :class="{ active: index === audioPlayer.getCurrentPlaylistIndex().value }"
          @click="playAt(index)"
        >
          <span class="queue-index">{{ index + 1 }}</span>
          <div class="queue-cover-wrap">
            <img
              v-if="item.song.cover"
              :src="convertToHttps(item.song.cover)"
              alt=""
              class="queue-cover"
              referrerpolicy="no-referrer"
            >
            <div v-else class="queue-cover queue-cover-fallback">
              <Icon name="music" :size="14" />
            </div>
          </div>
          <div class="queue-text">
            <div class="queue-title">{{ item.song.title }}</div>
            <div class="queue-artist">{{ item.song.artist }}</div>
          </div>
          <span
            v-if="index === audioPlayer.getCurrentPlaylistIndex().value"
            class="queue-playing"
          >
            <Icon name="volume-2" :size="16" />
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Icon from '~/components/UI/Icon.vue'
import { useAudioPlayer } from '~/composables/useAudioPlayer'
import { useLocale } from '~/utils/locale'
import { convertToHttps } from '~/utils/url'

const emit = defineEmits(['close'])

const audioPlayer = useAudioPlayer()
const { music } = useLocale()
const locale = computed(() => music.value?.playlistDrawer || {})

const playlist = computed(() => audioPlayer.getCurrentPlaylist().value)

const playAt = (index) => {
  const item = playlist.value[index]
  if (!item) return
  audioPlayer.playSong(item.song, playlist.value.map((p) => p.song), index)
}
</script>

<style scoped>
.drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(2px);
  display: flex;
  justify-content: flex-end;
}

.playlist-drawer {
  width: min(400px, 92vw);
  height: 100%;
  background: var(--panel-bg-dialog, var(--bg-secondary));
  border-left: 1px solid var(--border-primary);
  display: flex;
  flex-direction: column;
  animation: drawer-in 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
  box-shadow: -20px 0 60px var(--overlay-30);
}

@keyframes drawer-in {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 20px 14px;
  border-bottom: 1px solid var(--border-primary);
}

.drawer-title {
  font-size: 16px;
  font-weight: 700;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.drawer-count {
  font-size: 12px;
  color: var(--text-tertiary);
  background: var(--overlay-10);
  padding: 2px 8px;
  border-radius: 999px;
}

.drawer-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 10px;
  background: var(--overlay-10);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.drawer-close:hover {
  background: var(--overlay-20);
  color: var(--text-primary);
}

.drawer-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--text-tertiary);
  font-size: 14px;
}

.drawer-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.queue-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 12px;
  background: transparent;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s ease;
}

.queue-item:hover {
  background: var(--bg-hover, var(--overlay-10));
}

.queue-item.active {
  background: var(--primary-10);
}

.queue-index {
  width: 24px;
  text-align: center;
  font-size: 12px;
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.queue-cover-wrap {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.queue-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.queue-cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary, var(--overlay-10));
  color: var(--text-tertiary);
}

.queue-text {
  flex: 1;
  min-width: 0;
}

.queue-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.queue-artist {
  font-size: 12px;
  color: var(--text-tertiary);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.queue-playing {
  color: var(--primary);
  flex-shrink: 0;
}
</style>
