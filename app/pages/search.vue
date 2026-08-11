<template>
  <div class="search-page">
    <!-- 搜索栏 -->
    <div class="search-bar-wrap">
      <form class="search-bar" @submit.prevent="doSearch">
        <Icon name="search" :size="20" class="search-icon" />
        <input
          v-model="keyword"
          type="text"
          :placeholder="music.value.searchPlaceholder"
          class="search-input"
          autofocus
        >
        <button v-if="keyword" type="button" class="clear-btn" @click="clearSearch">
          <Icon name="x" :size="16" />
        </button>
      </form>

      <!-- 平台切换 -->
      <div class="platform-chips">
        <button
          v-for="platform in platforms"
          :key="platform.value"
          class="platform-chip"
          :class="{ active: platform.value === activePlatform }"
          @click="switchPlatform(platform.value)"
        >
          {{ platform.label }}
        </button>
      </div>
    </div>

    <!-- 搜索结果 -->
    <div class="results">
      <LoadingState v-if="searching" :title="music.value.searching" />
      <div v-else-if="error" class="result-error">
        <Icon name="alert-circle" :size="32" style="opacity: 0.4" />
        <p>{{ error }}</p>
      </div>
      <div v-else-if="results.length > 0">
        <div class="results-header">
          <span class="result-count">{{ music.value.resultsCount.replace('{0}', String(results.length)) }}</span>
          <button class="play-all-btn" @click="playAll">
            <Icon name="play" :size="16" />
            {{ music.value.playAll }}
          </button>
        </div>
        <div class="song-list">
          <SongRow
            v-for="(song, index) in results"
            :key="`${song.musicPlatform}:${song.musicId}`"
            :song="song"
            :index="index"
            :playlist="results"
          />
        </div>
      </div>
      <div v-else-if="hasSearched" class="result-empty">
        <Icon name="music" :size="40" style="opacity: 0.3" />
        <p>{{ music.value.noResults }}</p>
      </div>
      <div v-else class="result-empty result-idle">
        <Icon name="search" :size="40" style="opacity: 0.25" />
        <p>{{ music.value.searchHint }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icon from '~/components/UI/Icon.vue'
import LoadingState from '~/components/UI/Common/LoadingState.vue'
import SongRow from '~/components/Music/SongRow.vue'
import { useMusicSources } from '~/composables/useMusicSources'
import { useAudioPlayer } from '~/composables/useAudioPlayer'
import { useLocale } from '~/utils/locale'
import { useServerErrors } from '~/composables/useLocaleText'

const route = useRoute()
const router = useRouter()
const { music } = useLocale()
const { localize } = useServerErrors()

const keyword = ref('')
const activePlatform = ref('netease')
const results = ref([])
const searching = ref(false)
const error = ref('')
const hasSearched = ref(false)
let searchSeq = 0

const musicSources = useMusicSources()
const audioPlayer = useAudioPlayer()

const platforms = computed(() => music.value.searchPlatforms || [])

const performSearch = async () => {
  const q = keyword.value.trim()
  if (!q) return
  const seq = ++searchSeq
  searching.value = true
  error.value = ''
  hasSearched.value = true

  try {
    const res = await musicSources.searchSongs({
      keywords: q,
      platform: activePlatform.value,
      limit: 30
    })
    if (seq !== searchSeq) return
    if (res.success) {
      results.value = res.data || []
    } else {
      results.value = []
      error.value = res.error || music.value.searchFailed
    }
  } catch (e) {
    if (seq !== searchSeq) return
    if (e?.name === 'AbortError') return
    results.value = []
    error.value = localize(e, music.value.searchFailed)
  } finally {
    if (seq === searchSeq) searching.value = false
  }
}

const doSearch = () => {
  performSearch()
}

const switchPlatform = (platform) => {
  activePlatform.value = platform
  if (hasSearched.value && keyword.value.trim()) {
    performSearch()
  }
}

const clearSearch = () => {
  keyword.value = ''
  results.value = []
  hasSearched.value = false
  error.value = ''
}

const playAll = () => {
  if (results.value.length === 0) return
  audioPlayer.playSong(results.value[0], results.value, 0)
}

onMounted(() => {
  const initial = typeof route.query.q === 'string' ? route.query.q : ''
  if (initial) {
    keyword.value = initial
    performSearch()
  }
})
</script>

<style scoped>
.search-page {
  padding: 32px clamp(20px, 4vw, 56px);
  max-width: 960px;
  margin: 0 auto;
}

.search-bar-wrap {
  margin-bottom: 24px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 16px;
  background: var(--panel-bg, var(--bg-secondary));
  border: 1px solid var(--border-primary);
  box-shadow: 0 4px 20px var(--overlay-10);
  transition: all 0.2s ease;
}

.search-bar:focus-within {
  border-color: var(--primary);
  box-shadow: 0 4px 24px var(--primary-20);
}

.search-icon {
  color: var(--text-tertiary);
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 15px;
  min-width: 0;
}

.clear-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: var(--overlay-10);
  color: var(--text-tertiary);
  cursor: pointer;
}

.clear-btn:hover {
  background: var(--overlay-20);
  color: var(--text-secondary);
}

.platform-chips {
  display: flex;
  gap: 8px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.platform-chip {
  border: none;
  padding: 7px 16px;
  border-radius: 999px;
  background: var(--overlay-5);
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.platform-chip:hover {
  background: var(--overlay-10);
}

.platform-chip.active {
  background: var(--primary);
  color: #fff;
  font-weight: 600;
}

.results-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 0 4px;
}

.result-count {
  font-size: 13px;
  color: var(--text-tertiary);
}

.play-all-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  border: none;
  padding: 8px 16px;
  border-radius: 999px;
  background: var(--primary);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.play-all-btn:hover {
  filter: brightness(1.1);
}

.song-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.result-error,
.result-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px 0;
  color: var(--text-tertiary);
  font-size: 14px;
  text-align: center;
}

.result-idle {
  opacity: 0.8;
}

@media (max-width: 768px) {
  .search-page {
    padding: 20px 16px;
  }
}
</style>
