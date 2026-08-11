<template>
  <div class="settings-page">
    <h1 class="page-title">{{ music.value.settings.title }}</h1>

    <div class="setting-group">
      <h2 class="group-title">{{ music.value.settings.theme }}</h2>
      <div class="option-list">
        <button
          v-for="themeOption in theme.themes"
          :key="themeOption"
          class="option-item"
          :class="{ active: theme.selectedTheme.value === themeOption }"
          @click="theme.setTheme(themeOption)"
        >
          <span class="option-label">{{ themeLabel(themeOption) }}</span>
          <Icon v-if="theme.selectedTheme.value === themeOption" name="check" :size="16" />
        </button>
      </div>
    </div>

    <div class="setting-group">
      <h2 class="group-title">{{ music.value.settings.language }}</h2>
      <div class="option-list">
        <button
          v-if="isFollowingSystem"
          class="option-item active"
          @click="followSystemLocale"
        >
          <span class="option-label">{{ common.value.followSystem }}</span>
          <Icon name="check" :size="16" />
        </button>
        <button
          v-for="localeOption in supportedLocales"
          :key="localeOption.code"
          class="option-item"
          :class="{ active: !isFollowingSystem && currentLocale.value === localeOption.code }"
          @click="selectLocale(localeOption.code)"
        >
          <span class="option-label">{{ localeOption.label }}</span>
          <Icon
            v-if="!isFollowingSystem && currentLocale.value === localeOption.code"
            name="check"
            :size="16"
          />
        </button>
      </div>
    </div>

    <div class="setting-group">
      <h2 class="group-title">{{ music.value.settings.quality }}</h2>
      <div class="quality-list">
        <div v-for="platform in qualityPlatforms" :key="platform" class="quality-group">
          <span class="quality-platform">{{ platformLabel(platform) }}</span>
          <div class="option-list">
            <button
              v-for="option in quality.getQualityOptions(platform)"
              :key="option.value"
              class="option-item"
              :class="{ active: quality.getQuality(platform) === option.value }"
              @click="quality.saveQuality(platform, option.value)"
            >
              <span class="option-label">{{ option.label }}</span>
              <Icon v-if="quality.getQuality(platform) === option.value" name="check" :size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Icon from '~/components/UI/Icon.vue'
import { useLocale } from '~/utils/locale'
import { useTheme } from '~/composables/useTheme'
import { useAudioQuality } from '~/composables/useAudioQuality'
import { getPlatformDisplayName } from '~/utils/platforms'

const { music, theme: themeLocale, common, currentLocale, supportedLocales, isFollowingSystem, setLocale, followSystemLocale } = useLocale()
const theme = useTheme()
const quality = useAudioQuality()

const qualityPlatforms = ['netease', 'tencent', 'migu', 'bilibili']

const themeLabel = (t) => themeLocale.value[t] || t

const selectLocale = (code) => {
  setLocale(code, true)
}

const platformLabel = (platform) => {
  const siteConfig = {}
  return getPlatformDisplayName(platform, siteConfig, currentLocale.value)
}
</script>

<style scoped>
.settings-page {
  padding: 32px clamp(20px, 4vw, 56px);
  max-width: 720px;
  margin: 0 auto;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  margin: 0 0 24px;
  letter-spacing: -0.5px;
}

.setting-group {
  margin-bottom: 32px;
}

.group-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-secondary);
  margin: 0 0 12px;
}

.option-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border: 1px solid var(--border-primary);
  border-radius: 999px;
  background: var(--panel-bg, var(--bg-secondary));
  color: var(--text-primary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.option-item:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.option-item.active {
  border-color: var(--primary);
  color: var(--primary);
  font-weight: 600;
}

.quality-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quality-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.quality-platform {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-tertiary);
}

@media (max-width: 768px) {
  .settings-page {
    padding: 20px 16px;
  }
}
</style>
