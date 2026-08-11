// 本地收藏 / 歌单 / 播放历史（localStorage 存储）
import { ref, watch } from 'vue'

const FAVORITES_KEY = 'melo.favorites'
const PLAYLISTS_KEY = 'melo.playlists'
const HISTORY_KEY = 'melo.history'

export interface LocalSong {
  id: string
  title: string
  artist: string
  album?: string | null
  cover?: string | null
  duration?: number | null
  musicPlatform?: string
  musicId?: string
  sourceInfo?: Record<string, any>
}

const read = (key: string, fallback: any) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const favorites = ref<LocalSong[]>(read(FAVORITES_KEY, []))
const playlists = ref<Array<{ id: string; name: string; songs: LocalSong[]; createdAt: number }>>(
  read(PLAYLISTS_KEY, [])
)
const history = ref<LocalSong[]>(read(HISTORY_KEY, []))

watch(
  favorites,
  (value) => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(value))
    } catch {}
  },
  { deep: true }
)

watch(
  playlists,
  (value) => {
    try {
      localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(value))
    } catch {}
  },
  { deep: true }
)

watch(
  history,
  (value) => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(value.slice(0, 100)))
    } catch {}
  },
  { deep: true }
)

const songKey = (song: LocalSong) => `${song.musicPlatform || ''}:${song.musicId || song.id}`

export function useFavorites() {
  const isFavorite = (song: LocalSong) => {
    const key = songKey(song)
    return favorites.value.some((item) => songKey(item) === key)
  }

  const toggleFavorite = (song: LocalSong) => {
    if (isFavorite(song)) {
      favorites.value = favorites.value.filter((item) => songKey(item) !== songKey(song))
      return false
    }
    favorites.value = [song, ...favorites.value]
    return true
  }

  const addToHistory = (song: LocalSong) => {
    history.value = [song, ...history.value.filter((item) => songKey(item) !== songKey(song))].slice(
      0, 100
    )
  }

  const createPlaylist = (name: string) => {
    const id = `pl_${Date.now()}`
    playlists.value = [...playlists.value, { id, name, songs: [], createdAt: Date.now() }]
    return id
  }

  const deletePlaylist = (id: string) => {
    playlists.value = playlists.value.filter((item) => item.id !== id)
  }

  const renamePlaylist = (id: string, name: string) => {
    playlists.value = playlists.value.map((item) => (item.id === id ? { ...item, name } : item))
  }

  const addToPlaylist = (id: string, song: LocalSong) => {
    playlists.value = playlists.value.map((item) => {
      if (item.id !== id) return item
      if (item.songs.some((s) => songKey(s) === songKey(song))) return item
      return { ...item, songs: [...item.songs, song] }
    })
  }

  const removeFromPlaylist = (id: string, song: LocalSong) => {
    playlists.value = playlists.value.map((item) =>
      item.id === id
        ? { ...item, songs: item.songs.filter((s) => songKey(s) !== songKey(song)) }
        : item
    )
  }

  return {
    favorites,
    playlists,
    history,
    isFavorite,
    toggleFavorite,
    addToHistory,
    createPlaylist,
    deletePlaylist,
    renamePlaylist,
    addToPlaylist,
    removeFromPlaylist
  }
}
