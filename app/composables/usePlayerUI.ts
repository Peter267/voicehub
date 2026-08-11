// 播放器 UI 状态（全屏播放页 / 播放队列抽屉）
import { ref } from 'vue'

const fullPlayerOpen = ref(false)
const playlistDrawerOpen = ref(false)

export function usePlayerUI() {
  const openFullPlayer = () => {
    fullPlayerOpen.value = true
    playlistDrawerOpen.value = false
  }

  const closeFullPlayer = () => {
    fullPlayerOpen.value = false
  }

  const toggleFullPlayer = () => {
    fullPlayerOpen.value = !fullPlayerOpen.value
    if (fullPlayerOpen.value) playlistDrawerOpen.value = false
  }

  const openPlaylistDrawer = () => {
    playlistDrawerOpen.value = true
    fullPlayerOpen.value = false
  }

  const closePlaylistDrawer = () => {
    playlistDrawerOpen.value = false
  }

  const togglePlaylistDrawer = () => {
    playlistDrawerOpen.value = !playlistDrawerOpen.value
    if (playlistDrawerOpen.value) fullPlayerOpen.value = false
  }

  return {
    fullPlayerOpen,
    playlistDrawerOpen,
    openFullPlayer,
    closeFullPlayer,
    toggleFullPlayer,
    openPlaylistDrawer,
    closePlaylistDrawer,
    togglePlaylistDrawer
  }
}
