<template>
  <div class="song-row" :class="{ active: isCurrent, playing: isCurrent && isPlaying }" @dblclick="play">
    <!-- 序号 / 播放指示 -->
    <div class="song-index">
      <Icon v-if="isCurrent && isPlaying" name="volume-2" :size="16" class="eq-icon" />
      <Icon v-else-if="isCurrent" name="pause" :size="16" />
      <span v-else class="index-num">{{ index + 1 }}</span>
    </div>

    <!-- 封面 -->
    <div class="song-cover-wrap" @click="play">
      <img
        v-if="song.cover"
        :src="convertToHttps(song.cover)"
        alt=""
        class="song-cover"
        referrerpolicy="no-referrer"
        loading="lazy"
        @error="coverError = true"
      >
      <div v-else class="song-cover song-cover-fallback">
        <Icon name="music" :size="14" />
      </div>
    </div>

    <!-- 标题与歌手 -->
    <div class="song-main" @click="play">
      <div class="song-title">{{ song.title }}</div>
      <div class="song-artist">{{ song.artist }}</div>
    </div>

    <!-- 专辑 -->
    <div class="song-album hidden-sm">{{ song.album || '—' }}</div>

    <!-- 时长 -->
    <div class="song-duration hidden-sm">{{ formatDuration(song.duration) }}</div>

    <!-- 操作 -->
    <div class="song-actions" @click.stop>
      <button
        class="action-btn"
        :class="{ favorited: isFav }"
        :title="isFav ? '取消收藏' : '收藏'"
        @click="toggleFav"
      >
        <Icon :name="isFav ? 'heart-filled' : 'heart'" :size="16" />
      </button>
      <button class="action-btn" title="添加到歌单" @click="showPlaylistMenu = !showPlaylistMenu">
        <Icon name="plus" :size="16" />
      </button>
      <button class="action-btn play-btn" title="播放" @click="play">
        <Icon :name="isCurrent && isPlaying ? 'pause' : 'play'" :size="16" />
      </button>
    </div>

    <!-- 添加到歌单菜单 -->
    <div v-if="showPlaylistMenu" class="playlist-menu">
      <button v-for="pl in playlists" :key="pl.id" class="playlist-menu-item" @click="addTo(pl.id)">
        <Icon name="list-music" :size="14" />
        {{ pl.name }}
      </button>
      <button class="playlist-menu-item create-item" @click="createAndAdd">
        <Icon name="plus" :size="14" />
        {{ locale.newPlaylist }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from '~/components/UI/Icon.vue'
import { useAudioPlayer } from '~/composables/useAudioPlayer'
import { useFavorites } from '~/composables/useFavorites'
import { useLocale } from '~/utils/locale'
import { convertToHttps } from '~/utils/url'

const props = defineProps({
  song: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    default: 0
  },
  playlist: {
    type: Array,
    default: null
  }
})

const audioPlayer = useAudioPlayer()
const { isFavorite, toggleFavorite, playlists, addToPlaylist, createPlaylist } = useFavorites()
const { music } = useLocale()
const locale = computed(() => music.value?.songRow || {})

const coverError = ref(false)
const showPlaylistMenu = ref(false)

const isCurrent = computed(() => audioPlayer.isCurrentSong(props.song))
const isPlaying = computed(() => audioPlayer.getPlayingStatus().value && isCurrent.value)
const isFav = computed(() => isFavorite(toLocalSong()))

const toLocalSong = () => ({
  id: props.song.id,
  title: props.song.title,
  artist: props.song.artist,
  album: props.song.album,
  cover: props.song.cover,
  duration: props.song.duration,
  musicPlatform: props.song.musicPlatform,
  musicId: props.song.musicId
})

const play = () => {
  const list = props.playlist || null
  audioPlayer.playSong(props.song, list, props.index)
}

const toggleFav = () => {
  const added = toggleFavorite(toLocalSong())
  window.$showNotification(
    added ? (locale.value.added || '已收藏') : (locale.value.removed || '已取消收藏'),
    'success'
  )
}

const addTo = (id) => {
  addToPlaylist(id, toLocalSong())
  window.$showNotification(locale.value.addedToPlaylist || '已添加到歌单', 'success')
  showPlaylistMenu.value = false
}

const createAndAdd = async () => {
  const name = prompt(locale.value.playlistName || '歌单名称')
  if (!name) return
  const id = createPlaylist(name)
  addToPlaylist(id, toLocalSong())
  window.$showNotification(locale.value.addedToPlaylist || '已添加到歌单', 'success')
  showPlaylistMenu.value = false
}

const formatDuration = (duration) => {
  if (!duration || !Number.isFinite(Number(duration))) return '--:--'
  const total = Math.floor(Number(duration))
  const minutes = Math.floor(total / 60)
  const secs = total % 60
  return `${minutes}:${String(secs).padStart(2, '0')}`
}

const handleClickOutside = (event) => {
  if (showPlaylistMenu.value && !event.target.closest('.playlist-menu') && !event.target.closest('.action-btn')) {
    showPlaylistMenu.value = false
  }
}

watch(() => props.song?.cover, () => {
  coverError.value = false
})

onMounted(() => document.addEventListener('click', handleClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside))
</script>

<style scoped>
.song-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 12px;
  border-radius: 12px;
  transition: background 0.15s ease;
  cursor: pointer;
}

.song-row:hover {
  background: var(--bg-hover, var(--overlay-5));
}

.song-row.active {
  background: var(--primary-5);
}

.song-index {
  width: 28px;
  text-align: center;
  flex-shrink: 0;
  color: var(--text-tertiary);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.song-row.active .song-index {
  color: var(--primary);
}

.eq-icon {
  animation: none;
}

.song-cover-wrap {
  width: 42px;
  height: 42px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.song-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.song-cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary, var(--overlay-10));
  color: var(--text-tertiary);
}

.song-main {
  flex: 1;
  min-width: 0;
}

.song-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.song-row.active .song-title {
  color: var(--primary);
  font-weight: 600;
}

.song-artist {
  font-size: 12px;
  color: var(--text-tertiary);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.song-album {
  width: 180px;
  flex-shrink: 0;
  font-size: 12px;
  color: var(--text-tertiary);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.song-duration {
  width: 56px;
  flex-shrink: 0;
  font-size: 12px;
  color: var(--text-tertiary);
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.song-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s ease;
  flex-shrink: 0;
}

.song-row:hover .song-actions,
.song-row.active .song-actions {
  opacity: 1;
}

.action-btn {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.action-btn:hover {
  background: var(--overlay-10);
  color: var(--text-primary);
}

.action-btn.favorited {
  color: var(--color-error, #ef4444);
}

.play-btn {
  background: var(--primary-10);
  color: var(--primary);
}

.play-btn:hover {
  background: var(--primary-20);
}

.playlist-menu {
  position: absolute;
  right: 16px;
  top: 52px;
  z-index: 30;
  min-width: 180px;
  padding: 8px;
  border-radius: 12px;
  background: var(--panel-bg-dialog, var(--bg-secondary));
  border: 1px solid var(--border-primary);
  box-shadow: 0 12px 40px var(--overlay-30);
}

.playlist-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  text-align: left;
}

.playlist-menu-item:hover {
  background: var(--bg-hover, var(--overlay-10));
}

.create-item {
  color: var(--primary);
}

.song-row {
  position: relative;
}

@media (max-width: 768px) {
  .hidden-sm {
    display: none;
  }

  .song-actions {
    opacity: 1;
  }
}
</style>
