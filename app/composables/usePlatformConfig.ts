/**
 * 平台配置 Composable
 * 个人站点：平台启用与排序为静态配置，直接使用默认常量
 */

import { ref } from 'vue'
import { DEFAULT_PLATFORMS } from '~/utils/platforms'

export { DEFAULT_PLATFORMS }

const cache = {
  enabledPlatforms: ref<string[]>([...DEFAULT_PLATFORMS]),
  platformOrder: ref<string[]>([...DEFAULT_PLATFORMS]),
  loaded: ref(true)
}

/** 安全解析平台数组，解析失败时回退默认值 */
const parsePlatformArray = (value: unknown): string[] => {
  try {
    const arr = typeof value === 'string' ? JSON.parse(value) : value
    if (!Array.isArray(arr)) return [...DEFAULT_PLATFORMS]
    const valid = arr.filter((p: unknown) => (DEFAULT_PLATFORMS as readonly string[]).includes(p as string))
    return valid.length > 0 ? (valid as string[]) : [...DEFAULT_PLATFORMS]
  } catch {
    return [...DEFAULT_PLATFORMS]
  }
}

export const usePlatformConfig = () => {
  const enabledPlatforms = cache.enabledPlatforms
  const platformOrder = cache.platformOrder
  const loaded = cache.loaded

  const loadPlatformConfig = async () => {}

  const refreshPlatformConfig = async () => {}

  /**
   * 获取启用的平台列表（按配置的排序顺序）
   */
  const getAvailablePlatforms = (): string[] => {
    return platformOrder.value.filter((p) => enabledPlatforms.value.includes(p))
  }

  /**
   * 判断平台是否可用
   */
  const isPlatformEnabled = (platform: string): boolean => {
    return enabledPlatforms.value.includes(platform)
  }

  return {
    enabledPlatforms,
    platformOrder,
    loaded,
    loadPlatformConfig,
    refreshPlatformConfig,
    getAvailablePlatforms,
    isPlatformEnabled
  }
}
