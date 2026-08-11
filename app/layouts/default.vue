<template>
  <div class="app-shell" :class="{ 'is-welcome': isWelcome }">
    <!-- 全局通知容器 -->
    <LazyUINotificationContainer />

    <!-- 侧边导航（欢迎页不显示） -->
    <aside v-if="!isWelcome" class="app-sidebar">
      <NuxtLink to="/discover" class="brand-logo">
        <LogoMark class="brand-logo-mark" />
        <span class="brand-name">{{ siteTitleShort }}</span>
      </NuxtLink>

      <nav class="side-nav">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          :class="{ active: isNavActive(item.to) }"
        >
          <Icon :name="item.icon" :size="20" />
          <span>{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <div class="side-footer">
        <button class="nav-item login-entry" @click="toggleLoginMenu">
          <Icon :name="loginIcon" :size="20" />
          <span>{{ loginLabel }}</span>
        </button>
      </div>
    </aside>

    <!-- 主内容 -->
    <main class="app-main">
      <NuxtPage />
    </main>

    <!-- 迷你播放栏 -->
    <MiniPlayerBar v-if="!isWelcome" />

    <!-- 全屏播放页 -->
    <ClientOnly>
      <FullPlayer v-if="playerUI.fullPlayerOpen.value" @close="playerUI.closeFullPlayer()" />
    </ClientOnly>

    <!-- 播放队列抽屉 -->
    <ClientOnly>
      <PlaylistDrawer v-if="playerUI.playlistDrawerOpen.value" @close="playerUI.closePlaylistDrawer()" />
    </ClientOnly>

    <!-- 登录弹窗 -->
    <ClientOnly>
      <NeteaseLoginModal :show="loginModal === 'netease'" @close="closeLoginModal" @login-success="handleNeteaseLogin" />
      <QQMusicLoginModal :show="loginModal === 'qq'" @close="closeLoginModal" @login-success="handleQqLogin" />
    </ClientOnly>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Icon from '~/components/UI/Icon.vue'
import MiniPlayerBar from '~/components/Music/MiniPlayerBar.vue'
import FullPlayer from '~/components/Music/FullPlayer.vue'
import PlaylistDrawer from '~/components/Music/PlaylistDrawer.vue'
import NeteaseLoginModal from '~/components/Music/NeteaseLoginModal.vue'
import QQMusicLoginModal from '~/components/Music/QQMusicLoginModal.vue'
import LogoMark from '~/components/Music/LogoMark.vue'
import { usePlayerUI } from '~/composables/usePlayerUI'
import { useLocale } from '~/utils/locale'
import { useAudioPlayer } from '~/composables/useAudioPlayer'

const route = useRoute()
const playerUI = usePlayerUI()
const audioPlayer = useAudioPlayer()
const { music } = useLocale()

const siteTitleShort = computed(() => 'Melo')

const isWelcome = computed(() => route.path === '/')

const isNavActive = (to) => {
  if (to === '/my') return route.path === '/my'
  return route.path.startsWith(to)
}

const navItems = computed(() => [
  { to: '/discover', icon: 'compass', label: music.value.navDiscover },
  { to: '/search', icon: 'search', label: music.value.navSearch },
  { to: '/my', icon: 'heart', label: music.value.navMy },
  { to: '/settings', icon: 'settings', label: music.value.navSettings }
])

// 登录状态
const loginModal = ref('')
const neteaseCookie = ref('')
const qqCookie = ref('')
const neteaseUser = ref(null)
const qqUser = ref(null)

if (import.meta.client) {
  neteaseCookie.value = localStorage.getItem('netease_cookie') || ''
  qqCookie.value = localStorage.getItem('qq_music_cookie') || ''
}

const loginLabel = computed(() => {
  if (neteaseUser.value || qqUser.value) return music.value.loggedIn
  return music.value.login
})

const loginIcon = computed(() => (neteaseUser.value || qqUser.value ? 'user' : 'log-in'))

const toggleLoginMenu = () => {
  if (neteaseUser.value || qqUser.value) {
    neteaseUser.value = null
    qqUser.value = null
    if (import.meta.client) {
      localStorage.removeItem('netease_cookie')
      localStorage.removeItem('qq_music_cookie')
      window.$showNotification(music.value.loggedOut, 'success')
    }
    return
  }
  loginModal.value = loginModal.value ? '' : 'netease'
}

const closeLoginModal = () => {
  loginModal.value = ''
}

const handleNeteaseLogin = ({ cookie, user }) => {
  if (import.meta.client) {
    localStorage.setItem('netease_cookie', cookie)
    neteaseCookie.value = cookie
    neteaseUser.value = user
    window.$showNotification(music.value.loginSuccess, 'success')
  }
  closeLoginModal()
}

const handleQqLogin = (data) => {
  if (import.meta.client) {
    const cookie = data.cookie || ''
    localStorage.setItem('qq_music_cookie', cookie)
    qqCookie.value = cookie
    qqUser.value = data.user || null
    window.$showNotification(music.value.loginSuccess, 'success')
  }
  closeLoginModal()
}

// 播放歌曲时记录历史
watch(
  () => audioPlayer.getCurrentSong().value,
  (song) => {
    if (!song || import.meta.server) return
    import('~/composables/useFavorites').then(({ useFavorites }) => {
      const { addToHistory } = useFavorites()
      addToHistory({
        id: song.id,
        title: song.title,
        artist: song.artist,
        album: song.album,
        cover: song.cover,
        duration: song.duration,
        musicPlatform: song.musicPlatform,
        musicId: song.musicId
      })
    })
  }
)
</script>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  position: relative;
  background: var(--bg-primary);
  color: var(--text-primary);
}

.app-sidebar {
  width: 220px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  padding: 24px 16px 16px;
  border-right: 1px solid var(--border-primary);
  background: var(--panel-bg, var(--bg-secondary));
  position: sticky;
  top: 0;
  height: 100vh;
  z-index: 30;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 10px 20px;
  color: var(--text-primary);
  text-decoration: none;
}

.brand-logo-mark {
  width: 32px;
  height: 32px;
}

.brand-name {
  font-size: 20px;
  font-weight: 800;
  background: linear-gradient(120deg, #42d392, #647eff);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: -0.5px;
}

.side-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 15px;
  font-weight: 500;
  transition: all 0.2s ease;
  cursor: pointer;
  background: none;
  border: none;
  width: 100%;
  text-align: left;
}

.nav-item:hover {
  background: var(--bg-hover, var(--overlay-5));
  color: var(--text-primary);
}

.nav-item.active {
  background: var(--primary-10, var(--overlay-10));
  color: var(--primary);
}

.side-footer {
  padding-top: 8px;
  border-top: 1px solid var(--border-primary);
}

.login-entry {
  color: var(--text-tertiary);
}

.app-main {
  flex: 1;
  min-width: 0;
  padding-bottom: 96px;
}

@media (max-width: 768px) {
  .app-sidebar {
    width: 100%;
    height: auto;
    position: fixed;
    bottom: 0;
    top: auto;
    flex-direction: row;
    align-items: center;
    justify-content: space-around;
    padding: 6px 8px;
    border-right: none;
    border-top: 1px solid var(--border-primary);
    background: var(--panel-bg, var(--bg-secondary));
    backdrop-filter: blur(20px);
    z-index: 40;
  }

  .brand-logo {
    display: none;
  }

  .side-nav {
    flex-direction: row;
    flex: 1;
    justify-content: space-around;
  }

  .nav-item {
    flex-direction: column;
    gap: 2px;
    padding: 6px 10px;
    font-size: 11px;
    width: auto;
  }

  .side-footer {
    padding: 0;
    border: none;
  }

  .login-entry {
    flex-direction: column;
    gap: 2px;
    padding: 6px 10px;
    font-size: 11px;
    width: auto;
  }

  .app-main {
    padding-bottom: 140px;
  }
}
</style>
