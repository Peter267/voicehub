<template>
  <div class="welcome-container">
    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="bg-circle circle-1"></div>
      <div class="bg-circle circle-2"></div>
      <div class="bg-circle circle-3"></div>
    </div>

    <div class="content-wrapper">
      <!-- 左侧：Logo -->
      <div class="left-section animate-in-left">
        <div class="logo-wrapper">
          <div class="logo-glow"></div>
          <LogoMark class="logo-image" />
        </div>
      </div>

      <!-- 右侧：品牌信息 -->
      <div class="right-section">
        <div class="text-content animate-in-right">
          <h1 class="brand-title">Melo</h1>
          <p class="brand-subtitle">{{ music.value.welcomeSubtitle }}</p>
        </div>

        <div class="info-group animate-in-right-delay">
          <div class="feature-tags">
            <span v-for="(feature, index) in features" :key="index" class="tag">
              {{ feature }}
            </span>
          </div>

          <div class="loading-bar-container">
            <div class="loading-info">
              <span class="loading-text">{{ loadingText }}</span>
              <span class="loading-percent">{{ loadingPercent }}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-bar" :style="{ width: `${loadingPercent}%` }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="version-info">v1.0.0</div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import LogoMark from '~/components/Music/LogoMark.vue'
import { useLocale } from '~/utils/locale'

const router = useRouter()
const { music } = useLocale()

const loadingText = ref('')
const loadingPercent = ref(0)
let timer = null

const features = computed(() => music.value.welcomeFeatures || [])

onMounted(async () => {
  loadingText.value = music.value.loadingInit

  let progress = 0
  timer = window.setInterval(() => {
    if (progress < 70) {
      progress += Math.random() * 5
      if (progress > 70) progress = 70
      loadingPercent.value = Math.floor(progress)
    }
  }, 100)

  setTimeout(() => (loadingText.value = music.value.loadingEngine), 500)

  await new Promise((resolve) => setTimeout(resolve, 1800))

  loadingPercent.value = 90
  loadingText.value = music.value.loadingReady

  setTimeout(() => {
    loadingPercent.value = 100
    setTimeout(() => {
      router.replace('/discover')
    }, 250)
  }, 400)
})

onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>

<style scoped>
.welcome-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
  background: var(--bg-primary, #ffffff);
  color: var(--text-primary, #333);
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
}

.circle-1 {
  width: 60vh;
  height: 60vh;
  top: -10%;
  left: -10%;
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
  animation: float 10s infinite ease-in-out;
}

.circle-2 {
  width: 50vh;
  height: 50vh;
  bottom: -10%;
  right: -5%;
  background: linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%);
  animation: float 12s infinite ease-in-out reverse;
}

.circle-3 {
  width: 40vh;
  height: 40vh;
  top: 40%;
  left: 55%;
  background: linear-gradient(135deg, #42d392 0%, #647eff 100%);
  opacity: 0.18;
  animation: float 14s infinite ease-in-out;
}

@keyframes float {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(20px, 30px);
  }
}

.content-wrapper {
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 1200px;
  padding: 0 4rem;
  gap: 6rem;
}

.left-section {
  flex: 0 0 auto;
}

.logo-wrapper {
  position: relative;
  width: 300px;
  height: 300px;
}

.logo-image {
  width: 100%;
  height: 100%;
  position: relative;
  z-index: 2;
  filter: drop-shadow(0 20px 40px rgba(0, 0, 0, 0.18));
}

.logo-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 150%;
  height: 150%;
  background: radial-gradient(circle, rgba(66, 211, 146, 0.4) 0%, rgba(0, 0, 0, 0) 70%);
  z-index: 1;
  filter: blur(30px);
  animation: pulse 3.5s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.8;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.12);
    opacity: 1;
  }
}

.right-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  max-width: 500px;
}

.text-content {
  margin-bottom: 3rem;
  text-align: left;
}

.brand-title {
  font-size: 4.5rem;
  font-weight: 800;
  margin: 0 0 0.5rem 0;
  background: linear-gradient(120deg, #42d392, #647eff);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: -1.5px;
  line-height: 1.1;
}

.brand-subtitle {
  font-size: 1.15rem;
  color: var(--text-secondary, #666);
  font-weight: 400;
  letter-spacing: 4px;
  text-transform: uppercase;
  opacity: 0.8;
  margin: 0;
}

.info-group {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.feature-tags {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.tag {
  padding: 0.4rem 1rem;
  background: var(--overlay-5, rgba(255, 255, 255, 0.5));
  border: 1px solid var(--border-primary, rgba(0, 0, 0, 0.05));
  border-radius: 100px;
  font-size: 0.8rem;
  color: var(--text-secondary, #555);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.tag:hover {
  transform: translateY(-2px);
  background: var(--overlay-10, rgba(255, 255, 255, 0.6));
}

.loading-bar-container {
  width: 100%;
}

.loading-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
  color: var(--text-secondary, #666);
}

.loading-text {
  font-weight: 500;
}

.loading-percent {
  font-family: monospace;
  opacity: 0.8;
}

.progress-track {
  width: 100%;
  height: 4px;
  background: var(--overlay-10, rgba(0, 0, 0, 0.05));
  border-radius: 2px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #42d392, #647eff);
  border-radius: 2px;
  transition: width 0.3s ease-out;
}

.version-info {
  position: absolute;
  bottom: 2rem;
  right: 2rem;
  font-size: 0.75rem;
  color: var(--text-tertiary, #ccc);
  font-family: monospace;
}

/* 入场动画 */
.animate-in-left {
  animation: slideInLeft 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  opacity: 0;
}

.animate-in-right {
  animation: slideInRight 1s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s forwards;
  opacity: 0;
}

.animate-in-right-delay {
  animation: slideInRight 1s cubic-bezier(0.2, 0.8, 0.2, 1) 0.4s forwards;
  opacity: 0;
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@media (max-width: 900px) {
  .content-wrapper {
    flex-direction: column;
    gap: 3rem;
    text-align: center;
    padding: 0 2rem;
  }

  .right-section {
    align-items: center;
  }

  .text-content {
    text-align: center;
  }

  .logo-wrapper {
    width: 160px;
    height: 160px;
  }

  .brand-title {
    font-size: 3rem;
  }

  .animate-in-left,
  .animate-in-right,
  .animate-in-right-delay {
    animation-name: slideInUp;
  }
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
