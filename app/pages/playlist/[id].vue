<template>
  <div class="playlist-page">
    <LoadingState v-if="loading" :title="music.value.loading" />
    <div v-else-if="error" class="page-error">
      <Icon name="alert-circle" :size="32" style="opacity: 0.4" />
      <p>{{ error }}</p>
    </div>
    <template v-else>
      <!-- 歌单头部 -->
      <header class="playlist-header">
        <div class="cover-wrap">
          <img
            v-if="cover"
            :src="convertToHttps(cover)"
            alt=""
            class="cover-img"
            referrerpolicy="no-referrer"
            loading="lazy"
            @error="coverError = true"
          >
          <div v-else class="cover-img cover-fallback">
            <Icon name="music" :size="40" />
          </div>
        </div>

        <div class="header-info">
          <h1 class="pl-name">{{ detail.name || music.value.navDiscover }}</h1>
          <div class="pl-meta">
            <span v-if="creator" class="pl-creator">{{ creator }}</span>
            <span class="pl-meta-item">{{ music.value.my.songs(trackCount) }}</span>
            <span v-if="playCount > 0" class="pl-meta-item">{{ formatCount(playCount) }} 次播放</span>
          </div>
          <button class="play-all-btn" @click="playAll">
            <Icon name="play" :size="16" />
            {{ music.value.playAll }}
          </button>
        </div>
      </header>

      <!-- 歌曲列表 -->
      <div class="song-list">
        <SongRow
          v-for="(song, index) in songs"
          :key="song.musicId"
          :song="song"
          :index="index"
          :playlist="songs"
        />
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import Icon from '~/components/UI/Icon.vue'
import LoadingState from '~/components/UI/Common/LoadingState.vue'
import SongRow from '~/components/Music/SongRow.vue'
import { useAudioPlayer } from '~/composables/useAudioPlayer'
import { useLocale } from '~/utils/locale'
import { useServerErrors } from '~/composables/useLocaleText'
import { convertToHttps } from '~/utils/url'

const route = useRoute()
const { music } = useLocale()
const { localize } = useServerErrors()
const audioPlayer = useAudioPlayer()

const loading = ref(true)
const error = ref('')
const detail = ref({})
const songs = ref([])
const coverError = ref(false)

const cover = computed(() => {
  if (coverError.value) return ''
  return detail.value.coverImgUrl || detail.value.coverImg || ''
})
const creator = computed(() => detail.value.creator?.nickname || '')
const playCount = computed(() => detail.value.playCount || 0)
const trackCount = computed(() => songs.value.length)

const formatCount = (count) => {
  if (count >= 100000000) return `${(count / 100000000).toFixed(1)}亿`
  if (count >= 10000) return `${(count / 10000).toFixed(1)}万`
  return String(count)
}

onMounted(async () => {
  const id = route.params.id
  if (!id) {
    error.value = music.value.loadFailed
    loading.value = false
    return
  }

  try {
    const [detailRes, tracksRes] = await Promise.all([
      $fetch('/api/api-enhanced/netease/playlist_detail', { params: { id } }),
      $fetch('/api/api-enhanced/netease/playlist_track_all', { params: { id, limit: 200 } })
    ])

    if (detailRes?.code === 200 && detailRes?.playlist) {
      detail.value = detailRes.playlist
    }

    if (tracksRes?.code === 200 && Array.isArray(tracksRes.songs)) {
      songs.value = tracksRes.songs
        .map((item) => ({
          id: item.id,
          title: item.name,
          artist: (item.ar || []).map((a) => a.name).join('/'),
          album: item.al?.name || '',
          cover: item.al?.picUrl || '',
          duration: item.dt ? Math.round(item.dt / 1000) : 0,
          musicPlatform: 'netease',
          musicId: String(item.id)
        }))
        .filter((s) => s.musicId)
    }
  } catch (e) {
    error.value = localize(e, music.value.loadFailed)
  } finally {
    loading.value = false
  }
})

const playAll = () => {
  if (songs.value.length === 0) return
  audioPlayer.playSong(songs.value[0], songs.value, 0)
}
</script>

<style scoped>
.playlist-page {
  padding: 32px clamp(20px, 4vw, 56px);
  max-width: 960px;
  margin: 0 auto;
}

.playlist-header {
  display: flex;
  gap: 28px;
  margin-bottom: 32px;
}

.cover-wrap {
  flex-shrink: 0;
  width: 180px;
  height: 180px;
}

.cover-img {
  width: 100%;
  height: 100%;
  border-radius: 16px;
  object-fit: cover;
  box-shadow: 0 12px 32px var(--overlay-20);
}

.cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--overlay-10);
  color: var(--text-tertiary);
}

.header-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  min-width: 0;
}

.pl-name {
  font-size: 28px;
  font-weight: 800;
  margin: 0;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.pl-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: var(--text-tertiary);
}

.pl-creator {
  color: var(--text-secondary);
  font-weight: 500;
}

.pl-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.play-all-btn {
  align-self: flex-start;
  display: flex;
  align-items: center;
  gap: 6px;
  border: none;
  padding: 10px 22px;
  border-radius: 999px;
  background: linear-gradient(120deg, #42d392, #647eff);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 4px;
}

.play-all-btn:hover {
  filter: brightness(1.1);
  transform: scale(1.02);
}

.song-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.page-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px 0;
  color: var(--text-tertiary);
  font-size: 14px;
}

@media (max-width: 768px) {
  .playlist-page {
    padding: 20px 16px;
  }

  .playlist-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 16px;
  }

  .cover-wrap {
    width: 160px;
    height: 160px;
  }

  .pl-meta {
    justify-content: center;
    flex-wrap: wrap;
  }

  .play-all-btn {
    align-self: center;
  }
}
</style>
