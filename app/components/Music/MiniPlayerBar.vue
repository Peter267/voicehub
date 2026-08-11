<template>
  <div v-if="song" class="mini-player">
    <!-- 顶部进度条 -->
    <div
      class="mini-progress-track"
      @click="handleSeek"
    >
      <div class="mini-progress-fill" :style="{ width: `${progress}%` }" />
    </div>

    <div class="mini-player-inner">
      <!-- 歌曲信息 -->
      <div class="mini-song" @click="playerUI.openFullPlayer()">
        <div class="mini-cover-wrap">
          <img
            v-if="song.cover && !coverError"
            :src="convertToHttps(song.cover)"
            alt=""
            class="mini-cover"
            referrerpolicy="no-referrer"
            @error="coverError = true"
          >
          <div v-else class="mini-cover mini-cover-fallback">
            <Icon name="music" :size="18" />
          </div>
        </div>
        <div class="mini-song-text">
          <div class="mini-title">
            <MarqueeText :text="song.title" :speed="60" />
          </div>
          <div class="mini-artist">{{ song.artist }}</div>
        </div>
      </div>

      <!-- 控制按钮 -->
      <div class="mini-controls">
        <button class="mini-btn" :disabled="!audioPlayer.hasPrevious.value" @click="playPrevious">
          <Icon name="skip-back" :size="20" />
        </button>
        <button class="mini-btn mini-play" @click="togglePlay">
          <AppSpinner v-if="control.isLoadingTrack.value" :size="16" />
          <Icon v-else :name="control.isPlaying.value ? 'pause' : 'play'" :size="22" />
        </button>
        <button class="mini-btn" :disabled="!audioPlayer.hasNext.value" @click="playNext">
          <Icon name="skip-forward" :size="20" />
        </button>
      </div>

      <!-- 右侧操作 -->
      <div class="mini-actions">
        <button class="mini-btn" :title="locale.quality" @click="toggleQuality">
          <span class="quality-chip">{{ qualityText }}</span>
        </button>
        <button class="mini-btn" :title="locale.playlist" @click="playerUI.togglePlaylistDrawer()">
          <Icon name="list-music" :size="20" />
        </button>
        <button class="mini-btn" @click="playerUI.openFullPlayer()">
          <Icon name="expand" :size="20" />
        </button>
      </div>
    </div>

    <!-- 音质菜单 -->
    <div v-if="showQuality" class="quality-popover">
      <div
        v-for="option in qualityOptions"
        :key="option.value"
        class="quality-option"
        :class="{ active: isCurrentQuality(option.value) }"
        @click="selectQuality(option.value)"
      >
        <span>{{ option.label }}</span>
        <span v-if="option.description" class="quality-desc">{{ option.description }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from '~/components/UI/Icon.vue'
import AppSpinner from '~/components/UI/Common/AppSpinner.vue'
import MarqueeText from '~/components/UI/MarqueeText.vue'
import { useAudioPlayer } from '~/composables/useAudioPlayer'
import { useAudioPlayerControl } from '~/composables/useAudioPlayerControl'
import { useAudioQuality } from '~/composables/useAudioQuality'
import { usePlayerUI } from '~/composables/usePlayerUI'
import { useLocale } from '~/utils/locale'
import { convertToHttps } from '~/utils/url'

const props = defineProps({
  song: {
    type: Object,
    default: null
  }
})

const audioPlayer = useAudioPlayer()
const control = useAudioPlayerControl()
const quality = useAudioQuality()
const playerUI = usePlayerUI()
const { audioPlayer: playerLocale } = useLocale()
const locale = computed(() => playerLocale.value || {})

const coverError = ref(false)
const showQuality = ref(false)

const progress = computed(() => control.progress.value)
const qualityText = computed(() => quality.currentQualityText.value[platformKey.value] || '')

const platformKey = computed(() => {
  const platform = props.song?.musicPlatform
  if (platform === 'netease' || platform === 'netease-podcast') return 'netease'
  if (platform === 'tencent') return 'tencent'
  if (platform === 'migu') return 'migu'
  return 'netease'
})

const qualityOptions = computed(() => quality.getQualityOptions(platformKey.value))

const isCurrentQuality = (value) => control.isCurrentQuality(value)

const togglePlay = () => {
  if (control.isLoadingTrack.value) return
  if (control.isPlaying.value) {
    audioPlayer.pauseSong()
  } else {
    audioPlayer.playSong(props.song)
  }
}

const playNext = async () => {
  const success = await audioPlayer.playNext()
  if (!success) {
    window.$showNotification(locale.value.noNext || '没有下一首', 'info')
  }
}

const playPrevious = async () => {
  const success = await audioPlayer.playPrevious()
  if (!success) {
    window.$showNotification(locale.value.noPrevious || '没有上一首', 'info')
  }
}

const handleSeek = (event) => {
  const rect = event.currentTarget.getBoundingClientRect()
  const ratio = (event.clientX - rect.left) / rect.width
  control.seekToPosition(ratio)
}

const selectQuality = async (value) => {
  showQuality.value = false
  await control.switchQuality(value, props.song)
}

const toggleQuality = () => {
  showQuality.value = !showQuality.value
}

const handleClickOutside = (event) => {
  if (showQuality.value && !event.target.closest('.quality-popover') && !event.target.closest('.mini-player')) {
    showQuality.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.mini-player {
  position: fixed;
  left: 220px;
  right: 0;
  bottom: 0;
  z-index: 50;
  background: var(--panel-bg, var(--bg-secondary));
  border-top: 1px solid var(--border-primary);
  backdrop-filter: blur(20px);
}

.mini-progress-track {
  height: 3px;
  background: var(--overlay-10);
  cursor: pointer;
}

.mini-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #42d392, #647eff);
  border-radius: 2px;
}

.mini-player-inner {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 10px 20px;
  height: 64px;
}

.mini-song {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.mini-cover-wrap {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 14px var(--overlay-20);
}

.mini-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.mini-cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary, var(--overlay-10));
  color: var(--text-tertiary);
}

.mini-song-text {
  min-width: 0;
  flex: 1;
}

.mini-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  white-space: nowrap;
}

.mini-artist {
  font-size: 12px;
  color: var(--text-tertiary);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.mini-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mini-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.mini-btn:hover {
  background: var(--bg-hover, var(--overlay-10));
  color: var(--text-primary);
}

.mini-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.mini-play {
  background: var(--primary);
  color: #fff;
  box-shadow: 0 4px 14px var(--primary-30);
}

.mini-play:hover {
  background: var(--primary-hover);
  color: #fff;
}

.mini-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.quality-chip {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 8px;
  background: var(--primary-10);
  color: var(--primary);
}

.quality-popover {
  position: absolute;
  bottom: 74px;
  right: 24px;
  min-width: 220px;
  padding: 8px;
  border-radius: 14px;
  background: var(--panel-bg-dialog, var(--bg-secondary));
  border: 1px solid var(--border-primary);
  box-shadow: 0 12px 40px var(--overlay-30);
  z-index: 60;
}

.quality-option {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 9px 12px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-secondary);
  transition: all 0.15s ease;
}

.quality-option:hover {
  background: var(--bg-hover, var(--overlay-10));
}

.quality-option.active {
  color: var(--primary);
  font-weight: 600;
  background: var(--primary-10);
}

.quality-desc {
  font-size: 11px;
  color: var(--text-tertiary);
  font-weight: 400;
}

@media (max-width: 768px) {
  .mini-player {
    left: 0;
    bottom: 58px;
  }

  .mini-actions .mini-btn:first-child {
    display: none;
  }
}
</style>
