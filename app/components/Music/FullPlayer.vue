<template>
  <div class="full-player" @click.self="$emit('close')">
    <!-- 背景层：模糊封面 + 渐变 -->
    <div class="fp-bg">
      <img
        v-if="song?.cover && !coverError"
        :src="convertToHttps(song.cover)"
        alt=""
        class="fp-bg-image"
        referrerpolicy="no-referrer"
        @error="coverError = true"
      >
      <div class="fp-bg-overlay" />
    </div>

    <!-- 顶部按钮 -->
    <div class="fp-top">
      <button class="fp-btn glass-btn" :title="locale.collapse" @click="$emit('close')">
        <Icon name="chevron-down" :size="22" />
      </button>
      <button class="fp-btn glass-btn" :title="locale.fullscreen" @click="toggleFullscreen">
        <Icon :name="isFullscreen ? 'minimize' : 'maximize'" :size="20" />
      </button>
    </div>

    <div class="fp-content">
      <!-- 左侧：封面 + 歌曲信息 -->
      <div class="fp-left" :class="{ 'hide-lyrics': !hasLyrics }">
        <div class="fp-cover-wrap" :class="{ 'fp-cover-wide': !hasLyrics }">
          <div class="fp-cover-glow" />
          <img
            v-if="song?.cover && !coverError"
            :src="convertToHttps(song.cover)"
            alt=""
            class="fp-cover"
            referrerpolicy="no-referrer"
            @error="coverError = true"
          >
          <div v-else class="fp-cover fp-cover-fallback">
            <Icon name="music" :size="64" />
          </div>
        </div>

        <div class="fp-song-info">
          <h1 class="fp-title">{{ song?.title || '' }}</h1>
          <div class="fp-meta">
            <span class="fp-artist">{{ song?.artist || '' }}</span>
            <template v-if="song?.album">
              <span class="fp-divider">/</span>
              <span class="fp-album">{{ song.album }}</span>
            </template>
          </div>
          <div class="fp-platform-chip">{{ platformLabel }}</div>
        </div>
      </div>

      <!-- 右侧：歌词 -->
      <div v-if="hasLyrics" class="fp-right">
        <AMLyric :current-time="control.currentTime.value" class="fp-lyric" />
      </div>
      <div v-else class="fp-right fp-empty-lyric">
        <div class="fp-empty-inner">
          <Icon name="music" :size="48" style="opacity: 0.35" />
          <p class="fp-empty-text">{{ locale.noLyric }}</p>
        </div>
      </div>
    </div>

    <!-- 底部控制区 -->
    <div class="fp-bottom">
      <!-- 进度条 -->
      <div class="fp-progress-row">
        <span class="fp-time">{{ formatTime(control.currentTime.value) }}</span>
        <div
          class="fp-progress-track"
          @click="handleSeek"
          @mousedown="startDrag"
          @mousemove="dragging && handleSeek($event)"
          @mouseup="dragging = false"
          @mouseleave="dragging = false"
        >
          <div class="fp-progress-fill" :style="{ width: `${control.progress.value}%` }">
            <div class="fp-progress-thumb" />
          </div>
        </div>
        <span class="fp-time">{{ formatTime(control.duration.value) }}</span>
      </div>

      <!-- 控制按钮 -->
      <div class="fp-controls-row">
        <div class="fp-controls-left">
          <button class="fp-btn" :title="locale.playMode" @click="cyclePlayMode">
            <Icon :name="playModeIcon" :size="20" />
          </button>
        </div>

        <div class="fp-controls-center">
          <button class="fp-btn" :disabled="!audioPlayer.hasPrevious.value" @click="playPrevious">
            <Icon name="skip-back" :size="28" />
          </button>
          <button class="fp-btn fp-play-btn" @click="togglePlay">
            <AppSpinner v-if="control.isLoadingTrack.value" :size="26" />
            <Icon v-else :name="control.isPlaying.value ? 'pause' : 'play'" :size="30" />
          </button>
          <button class="fp-btn" :disabled="!audioPlayer.hasNext.value" @click="playNext">
            <Icon name="skip-forward" :size="28" />
          </button>
        </div>

        <div class="fp-controls-right">
          <VolumeControl class="fp-volume" />
          <button class="fp-btn fp-quality-btn" :title="locale.quality" @click="toggleQuality">
            <span class="quality-chip">{{ qualityText }}</span>
          </button>
          <button class="fp-btn" :title="locale.playlist" @click="$emit('open-playlist')">
            <Icon name="list-music" :size="20" />
          </button>
        </div>
      </div>
    </div>

    <!-- 音质菜单 -->
    <div v-if="showQuality" class="fp-quality-menu">
      <div
        v-for="option in qualityOptions"
        :key="option.value"
        class="quality-option"
        :class="{ active: control.isCurrentQuality(option.value) }"
        @click="selectQuality(option.value)"
      >
        <span>{{ option.label }}</span>
        <span v-if="option.description" class="quality-desc">{{ option.description }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from '~/components/UI/Icon.vue'
import AppSpinner from '~/components/UI/Common/AppSpinner.vue'
import AMLyric from '~/components/Player/PlayerLyric/AMLyric.vue'
import VolumeControl from '~/components/UI/AudioPlayer/VolumeControl.vue'
import { useAudioPlayer } from '~/composables/useAudioPlayer'
import { useAudioPlayerControl } from '~/composables/useAudioPlayerControl'
import { useAudioQuality } from '~/composables/useAudioQuality'
import { useLyricManager } from '~/composables/useLyricManager'
import { useLocale } from '~/utils/locale'
import { convertToHttps } from '~/utils/url'

const props = defineProps({})

const emit = defineEmits(['close', 'open-playlist'])

const audioPlayer = useAudioPlayer()
const control = useAudioPlayerControl()
const quality = useAudioQuality()
const lyricManager = useLyricManager()
const { music } = useLocale()

const locale = computed(() => music.value?.fullPlayer || {})

const song = computed(() => audioPlayer.getCurrentSong().value)
const hasLyrics = computed(
  () => lyricManager.lyrics.value && lyricManager.lyrics.value.length > 0
)

const coverError = ref(false)
const isFullscreen = ref(false)
const showQuality = ref(false)
const dragging = ref(false)

const platformKey = computed(() => {
  const platform = song.value?.musicPlatform
  if (platform === 'netease' || platform === 'netease-podcast') return 'netease'
  if (platform === 'tencent') return 'tencent'
  if (platform === 'migu') return 'migu'
  if (platform === 'bilibili') return 'bilibili'
  return 'netease'
})

const platformLabel = computed(() => {
  const map = {
    netease: '网易云音乐',
    tencent: 'QQ 音乐',
    migu: '咪咕音乐',
    bilibili: '哔哩哔哩'
  }
  return map[platformKey.value] || platformKey.value
})

const qualityOptions = computed(() => quality.getQualityOptions(platformKey.value))
const qualityText = computed(() => quality.currentQualityText.value[platformKey.value] || '')

const playModeIcon = computed(() => {
  if (control.playMode.value === 'loopOne') return 'repeat-1'
  if (control.playMode.value === 'order') return 'repeat'
  return 'shuffle'
})

const cyclePlayMode = () => {
  const order = ['order', 'loopOne', 'off']
  const current = control.playMode.value
  const next = order[(order.indexOf(current) + 1) % order.length]
  control.setPlayMode(next)
}

const togglePlay = () => {
  if (control.isLoadingTrack.value) return
  if (control.isPlaying.value) {
    audioPlayer.pauseSong()
  } else {
    audioPlayer.playSong(song.value)
  }
}

const playNext = async () => {
  const success = await audioPlayer.playNext()
  if (!success) window.$showNotification(locale.value.noNext || '没有下一首', 'info')
}

const playPrevious = async () => {
  const success = await audioPlayer.playPrevious()
  if (!success) window.$showNotification(locale.value.noPrevious || '没有上一首', 'info')
}

const handleSeek = (event) => {
  const rect = event.currentTarget.getBoundingClientRect()
  const ratio = (event.clientX - rect.left) / rect.width
  control.seekToPosition(ratio)
}

const startDrag = () => {
  dragging.value = true
}

const selectQuality = async (value) => {
  showQuality.value = false
  await control.switchQuality(value, song.value)
}

const toggleQuality = () => {
  showQuality.value = !showQuality.value
}

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.floor(seconds)
  const minutes = Math.floor(total / 60)
  const secs = total % 60
  return `${minutes}:${String(secs).padStart(2, '0')}`
}

const toggleFullscreen = async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  } catch {
    // 忽略全屏失败
  }
}

const onFullscreenChange = () => {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

const handleKeydown = (event) => {
  if (event.code === 'Space') {
    event.preventDefault()
    togglePlay()
  } else if (event.code === 'ArrowRight') {
    control.seek(control.currentTime.value + 5)
  } else if (event.code === 'ArrowLeft') {
    control.seek(control.currentTime.value - 5)
  } else if (event.code === 'Escape') {
    emit('close')
  }
}

// 切歌时重置封面错误状态
watch(song, () => {
  coverError.value = false
})

onMounted(() => {
  document.addEventListener('fullscreenchange', onFullscreenChange)
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  window.removeEventListener('keydown', handleKeydown)
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {})
  }
})
</script>

<style scoped>
.full-player {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  flex-direction: column;
  background: #101014;
  color: #fff;
  overflow: hidden;
}

.fp-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.fp-bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.15);
  filter: blur(60px) saturate(1.2);
  opacity: 0.55;
  animation: bg-pan 24s ease-in-out infinite alternate;
}

.fp-bg-overlay {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 20% 10%, rgba(255, 255, 255, 0.08), transparent 45%),
    linear-gradient(180deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.55) 55%, #0c0c10 100%);
}

@keyframes bg-pan {
  from {
    transform: scale(1.12) translate(-0.5%, -0.5%);
  }
  to {
    transform: scale(1.22) translate(1%, 1%);
  }
}

.fp-top {
  position: relative;
  z-index: 10;
  display: flex;
  gap: 12px;
  padding: 28px 32px 0;
}

.glass-btn {
  background: rgba(255, 255, 255, 0.1) !important;
  backdrop-filter: blur(10px);
}

.fp-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.75);
  cursor: pointer;
  transition: all 0.25s ease;
}

.fp-btn:hover {
  background: rgba(255, 255, 255, 0.18);
  transform: scale(1.06);
}

.fp-btn:active {
  transform: scale(0.95);
}

.fp-btn:disabled {
  opacity: 0.3;
  cursor: default;
  transform: none;
}

.fp-content {
  position: relative;
  z-index: 1;
  flex: 1;
  display: grid;
  grid-template-columns: minmax(360px, 42%) 1fr;
  align-items: center;
  gap: 48px;
  padding: 24px min(6vw, 96px);
  min-height: 0;
}

.fp-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  min-width: 0;
}

.fp-cover-wrap {
  position: relative;
  width: min(38vh, 380px);
  height: min(38vh, 380px);
}

.fp-cover-wide {
  width: min(52vh, 520px);
  height: min(52vh, 520px);
}

.fp-cover-glow {
  position: absolute;
  inset: -18%;
  background: radial-gradient(circle, rgba(66, 211, 146, 0.22) 0%, transparent 65%);
  filter: blur(24px);
  z-index: -1;
}

.fp-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 18px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.55);
  display: block;
}

.fp-cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(140deg, #2a2f3a, #1a1d26);
  color: rgba(255, 255, 255, 0.4);
}

.fp-song-info {
  text-align: center;
  max-width: 100%;
  min-width: 0;
}

.fp-title {
  font-size: clamp(24px, 3vw, 36px);
  font-weight: 800;
  margin: 0 0 10px;
  letter-spacing: -0.5px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  max-width: 100%;
  text-shadow: 0 2px 20px rgba(0, 0, 0, 0.4);
}

.fp-meta {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  overflow: hidden;
  white-space: nowrap;
}

.fp-divider {
  opacity: 0.4;
}

.fp-platform-chip {
  display: inline-block;
  margin-top: 12px;
  padding: 4px 12px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.7);
}

.fp-right {
  min-width: 0;
  height: min(62vh, 620px);
  position: relative;
}

.fp-lyric {
  width: 100%;
  height: 100%;
}

.fp-empty-lyric {
  display: flex;
  align-items: center;
  justify-content: center;
}

.fp-empty-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: rgba(255, 255, 255, 0.5);
}

.fp-empty-text {
  font-size: 16px;
  letter-spacing: 1px;
}

.fp-bottom {
  position: relative;
  z-index: 10;
  padding: 0 min(6vw, 96px) 28px;
}

.fp-progress-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}

.fp-time {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.55);
  min-width: 44px;
}

.fp-progress-track {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.15);
  cursor: pointer;
  position: relative;
}

.fp-progress-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  border-radius: 3px;
  background: linear-gradient(90deg, #42d392, #647eff);
  transition: width 0.1s linear;
}

.fp-progress-thumb {
  position: absolute;
  right: -7px;
  top: 50%;
  transform: translateY(-50%);
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4);
}

.fp-controls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.fp-controls-center {
  display: flex;
  align-items: center;
  gap: 12px;
}

.fp-play-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(12px);
  color: #fff;
}

.fp-play-btn:hover {
  background: rgba(255, 255, 255, 0.22);
  color: #fff;
}

.fp-controls-left,
.fp-controls-right {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 180px;
}

.fp-controls-right {
  justify-content: flex-end;
}

.quality-chip {
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.8);
}

.fp-quality-menu {
  position: absolute;
  right: min(6vw, 96px);
  bottom: 150px;
  z-index: 20;
  min-width: 240px;
  padding: 10px;
  border-radius: 16px;
  background: rgba(20, 20, 26, 0.92);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 16px 50px rgba(0, 0, 0, 0.5);
}

.quality-option {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 14px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  transition: all 0.15s ease;
}

.quality-option:hover {
  background: rgba(255, 255, 255, 0.08);
}

.quality-option.active {
  color: #42d392;
  font-weight: 600;
  background: rgba(66, 211, 146, 0.12);
}

.quality-desc {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.4);
  font-weight: 400;
}

/* 无歌词时隐藏右侧 */
.fp-content.single-column .fp-right {
  display: none;
}

/* 移动端 */
@media (max-width: 900px) {
  .fp-content {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    gap: 20px;
    padding: 16px 20px;
  }

  .fp-left {
    flex-direction: row;
    gap: 16px;
  }

  .fp-cover-wrap {
    width: 120px;
    height: 120px;
  }

  .fp-cover-wide {
    width: 140px;
    height: 140px;
  }

  .fp-song-info {
    text-align: left;
  }

  .fp-meta {
    justify-content: flex-start;
  }

  .fp-right {
    height: 100%;
    min-height: 0;
  }

  .fp-bottom {
    padding: 0 16px 16px;
  }

  .fp-controls-left {
    min-width: 0;
  }

  .fp-controls-right .fp-volume {
    display: none;
  }

  .fp-controls-right {
    min-width: 0;
  }

  .fp-controls-left,
  .fp-controls-right {
    flex: 1;
  }
}
</style>
