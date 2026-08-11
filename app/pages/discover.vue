<template>
  <div class="discover-page">
    <!-- 顶部 Hero + 搜索 -->
    <header class="page-hero">
      <h1 class="page-title">{{ music.value.discoverTitle }}</h1>
      <p class="page-subtitle">{{ music.value.discoverSubtitle }}</p>

      <form class="hero-search" @submit.prevent="doSearch">
        <Icon name="search" :size="20" class="search-icon" />
        <input
          v-model="keyword"
          type="text"
          :placeholder="music.value.searchPlaceholder"
          class="search-input"
        >
        <button type="submit" class="search-btn">{{ music.value.search }}</button>
      </form>
    </header>

    <!-- 推荐歌单 -->
    <section class="section">
      <h2 class="section-title">{{ music.value.recommended }}</h2>
      <LoadingState v-if="loading" :title="music.value.loading" />
      <div v-else class="card-grid">
        <PlaylistCard
          v-for="item in recommended"
          :key="item.id"
          :playlist="item"
          @open="openPlaylist"
          @quick-play="quickPlayPlaylist"
        />
      </div>
    </section>

    <!-- 热门歌单 -->
    <section class="section">
      <div class="section-header">
        <h2 class="section-title">{{ music.value.hotPlaylists }}</h2>
        <div class="cat-chips">
          <button
            v-for="cat in categories"
            :key="cat"
            class="cat-chip"
            :class="{ active: cat === activeCat }"
            @click="switchCat(cat)"
          >
            {{ cat }}
          </button>
        </div>
      </div>
      <LoadingState v-if="loadingHot" :title="music.value.loading" />
      <div v-else class="card-grid">
        <PlaylistCard
          v-for="item in hotPlaylists"
          :key="item.id"
          :playlist="item"
          @open="openPlaylist"
          @quick-play="quickPlayPlaylist"
        />
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import Icon from '~/components/UI/Icon.vue'
import LoadingState from '~/components/UI/Common/LoadingState.vue'
import PlaylistCard from '~/components/Music/PlaylistCard.vue'
import { useMusicSources } from '~/composables/useMusicSources'
import { useLocale } from '~/utils/locale'
import { useAudioPlayer } from '~/composables/useAudioPlayer'

const router = useRouter()
const { music } = useLocale()

const keyword = ref('')
const loading = ref(true)
const loadingHot = ref(true)
const recommended = ref([])
const hotPlaylists = ref([])
const activeCat = ref('全部')
const categories = ['全部', '华语', '流行', '摇滚', '民谣', '电子', 'ACG', '轻音乐']

const musicSources = useMusicSources()
const audioPlayer = useAudioPlayer()

const fetchRecommended = async () => {
  loading.value = true
  try {
    const res = await $fetch('/api/api-enhanced/netease/personalized', {
      params: { limit: 10 }
    })
    if (res?.code === 200 && Array.isArray(res.result)) {
      recommended.value = res.result.map((item) => ({
        id: item.id,
        name: item.name,
        coverImgUrl: item.picUrl,
        playCount: item.playCount
      }))
    }
  } catch (e) {
    console.warn('[discover] 推荐歌单获取失败:', e)
  } finally {
    loading.value = false
  }
}

const fetchHotPlaylists = async (cat = '全部') => {
  loadingHot.value = true
  try {
    const params = { limit: 12, offset: 0, order: 'hot' }
    if (cat && cat !== '全部') params.cat = cat
    const res = await $fetch('/api/api-enhanced/netease/top_playlist', { params })
    if (res?.code === 200 && Array.isArray(res.playlists)) {
      hotPlaylists.value = res.playlists.map((item) => ({
        id: item.id,
        name: item.name,
        coverImgUrl: item.coverImgUrl,
        playCount: item.playCount,
        creator: item.creator?.nickname || ''
      }))
    }
  } catch (e) {
    console.warn('[discover] 热门歌单获取失败:', e)
  } finally {
    loadingHot.value = false
  }
}

const switchCat = (cat) => {
  activeCat.value = cat
  fetchHotPlaylists(cat)
}

const doSearch = () => {
  const q = keyword.value.trim()
  if (!q) return
  router.push({ path: '/search', query: { q } })
}

const openPlaylist = (playlist) => {
  router.push(`/playlist/${playlist.id}`)
}

const quickPlayPlaylist = async (playlist) => {
  try {
    const res = await $fetch('/api/api-enhanced/netease/playlist_track_all', {
      params: { id: playlist.id, limit: 100 }
    })
    if (res?.code === 200 && Array.isArray(res.songs)) {
      const songs = res.songs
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
      if (songs.length > 0) {
        audioPlayer.playSong(songs[0], songs, 0)
        window.$showNotification(music.value.playingPlaylist || '开始播放', 'success')
      }
    }
  } catch (e) {
    console.warn('[discover] 歌单快速播放失败:', e)
    window.$showNotification(music.value.loadFailed || '播放失败', 'error')
  }
}

onMounted(() => {
  fetchRecommended()
  fetchHotPlaylists()
})
</script>

<style scoped>
.discover-page {
  padding: 32px clamp(20px, 4vw, 56px);
  max-width: 1280px;
  margin: 0 auto;
}

.page-hero {
  margin-bottom: 40px;
}

.page-title {
  font-size: 32px;
  font-weight: 800;
  margin: 0 0 6px;
  letter-spacing: -0.5px;
  background: linear-gradient(120deg, #42d392, #647eff);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  display: inline-block;
}

.page-subtitle {
  font-size: 14px;
  color: var(--text-tertiary);
  margin: 0 0 24px;
}

.hero-search {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 560px;
  padding: 8px 8px 8px 16px;
  border-radius: 999px;
  background: var(--panel-bg, var(--bg-secondary));
  border: 1px solid var(--border-primary);
  box-shadow: 0 4px 20px var(--overlay-10);
  transition: all 0.2s ease;
}

.hero-search:focus-within {
  border-color: var(--primary);
  box-shadow: 0 4px 24px var(--primary-20);
}

.search-icon {
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 14px;
  min-width: 0;
}

.search-btn {
  border: none;
  border-radius: 999px;
  padding: 8px 22px;
  background: linear-gradient(120deg, #42d392, #647eff);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.search-btn:hover {
  filter: brightness(1.1);
  transform: scale(1.03);
}

.section {
  margin-bottom: 40px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.section-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.cat-chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.cat-chip {
  border: none;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--overlay-5);
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cat-chip:hover {
  background: var(--overlay-10);
  color: var(--text-primary);
}

.cat-chip.active {
  background: var(--primary);
  color: #fff;
  font-weight: 600;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 20px;
}

@media (max-width: 768px) {
  .discover-page {
    padding: 20px 16px;
  }

  .card-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 14px;
  }
}
</style>
