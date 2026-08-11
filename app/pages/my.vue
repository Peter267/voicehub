<template>
  <div class="my-page">
    <h1 class="page-title">{{ music.value.navMy }}</h1>

    <!-- 分类 Tab -->
    <div class="tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab"
        :class="{ active: tab.key === activeTab }"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- 收藏 -->
    <template v-if="activeTab === 'favorites'">
      <div v-if="favorites.length === 0" class="empty-state">
        <Icon name="heart" :size="40" style="opacity: 0.3" />
        <p>{{ music.value.my.emptyFavorites }}</p>
      </div>
      <div v-else class="song-list">
        <SongRow
          v-for="(song, index) in favorites"
          :key="song.id"
          :song="song"
          :index="index"
          :playlist="favorites"
        />
      </div>
    </template>

    <!-- 本地歌单 -->
    <template v-else-if="activeTab === 'playlists'">
      <div class="pl-grid">
        <button
          v-for="pl in playlists"
          :key="pl.id"
          class="pl-card"
          @click="openPlaylist(pl)"
        >
          <div class="pl-cover">
            <Icon name="list-music" :size="24" />
            <span class="pl-count">{{ music.value.my.songs(pl.songs.length) }}</span>
          </div>
          <span class="pl-name">{{ pl.name }}</span>
        </button>
        <button class="pl-card pl-card-new" @click="createPlaylist">
          <Icon name="plus" :size="24" />
          <span class="pl-name">{{ music.value.songRow.newPlaylist }}</span>
        </button>
      </div>
    </template>

    <!-- 播放历史 -->
    <template v-else>
      <div v-if="history.length === 0" class="empty-state">
        <Icon name="history" :size="40" style="opacity: 0.3" />
        <p>{{ music.value.my.emptyHistory }}</p>
      </div>
      <div v-else class="song-list">
        <SongRow
          v-for="(song, index) in history"
          :key="song.id"
          :song="song"
          :index="index"
          :playlist="history"
        />
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import Icon from '~/components/UI/Icon.vue'
import SongRow from '~/components/Music/SongRow.vue'
import { useFavorites } from '~/composables/useFavorites'
import { useAudioPlayer } from '~/composables/useAudioPlayer'
import { useLocale } from '~/utils/locale'

const { music } = useLocale()
const favoritesStore = useFavorites()
const audioPlayer = useAudioPlayer()

const favorites = favoritesStore.favorites
const playlists = favoritesStore.playlists
const history = favoritesStore.history

const activeTab = ref('favorites')

const tabs = computed(() => [
  { key: 'favorites', label: music.value.my.favorites },
  { key: 'playlists', label: music.value.my.playlists },
  { key: 'history', label: music.value.my.history }
])

const createPlaylist = () => {
  const name = window.prompt(music.value.songRow.playlistName)
  if (!name || !name.trim()) return
  favoritesStore.createPlaylist(name.trim())
}

const openPlaylist = (pl) => {
  const songList = pl.songs || []
  if (songList.length > 0) {
    audioPlayer.playSong(songList[0], songList, 0)
  }
}
</script>

<style scoped>
.my-page {
  padding: 32px clamp(20px, 4vw, 56px);
  max-width: 960px;
  margin: 0 auto;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  margin: 0 0 20px;
  letter-spacing: -0.5px;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--border-primary);
  padding-bottom: 12px;
}

.tab {
  border: none;
  background: none;
  padding: 8px 18px;
  border-radius: 999px;
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab:hover {
  color: var(--text-primary);
  background: var(--overlay-5);
}

.tab.active {
  color: #fff;
  background: linear-gradient(120deg, #42d392, #647eff);
  font-weight: 600;
}

.song-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px 0;
  color: var(--text-tertiary);
  font-size: 14px;
}

.pl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

.pl-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 18px 12px;
  border: 1px solid var(--border-primary);
  border-radius: 16px;
  background: var(--panel-bg, var(--bg-secondary));
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--text-primary);
}

.pl-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px var(--overlay-20);
  border-color: var(--primary);
}

.pl-cover {
  width: 64px;
  height: 64px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border-radius: 14px;
  background: var(--overlay-10);
  color: var(--text-secondary);
}

.pl-count {
  font-size: 11px;
  color: var(--text-tertiary);
}

.pl-name {
  font-size: 13px;
  font-weight: 500;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.pl-card-new {
  border-style: dashed;
  color: var(--text-tertiary);
  background: transparent;
}

.pl-card-new:hover {
  color: var(--primary);
}

@media (max-width: 768px) {
  .my-page {
    padding: 20px 16px;
  }
}
</style>
