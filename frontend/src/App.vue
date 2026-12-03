<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'

const route = useRoute()
const mobileMenuOpen = ref(false)
const themes = [
  { id: 'iris', name: '鸢尾紫' },
  { id: 'ocean', name: '深海青' },
  { id: 'sunset', name: '日落橙' },
]
function savedPreference(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}
const savedTheme = savedPreference('polyp-theme', 'iris')
const theme = ref(themes.some((item) => item.id === savedTheme) ? savedTheme : 'iris')
const motionEnabled = ref(savedPreference('polyp-motion', 'on') !== 'off')
const pageVisible = ref(!document.hidden)
function updateVisibility() {
  pageVisible.value = !document.hidden
}
document.addEventListener('visibilitychange', updateVisibility)
onBeforeUnmount(() => document.removeEventListener('visibilitychange', updateVisibility))
watch(
  [theme, motionEnabled],
  ([color, motion]) => {
    document.documentElement.dataset.theme = color
    document.documentElement.dataset.motion = motion ? 'on' : 'off'
    try {
      localStorage.setItem('polyp-theme', color)
      localStorage.setItem('polyp-motion', motion ? 'on' : 'off')
    } catch {
      /* Settings still work when browser storage is unavailable. */
    }
  },
  { immediate: true },
)

const researchNavigation = [
  { name: 'dashboard', label: '项目概览', icon: 'grid', to: '/overview' },
  { name: 'training', label: '训练方法', icon: 'activity', to: '/training' },
  { name: 'datasets', label: '数据管理', icon: 'database', to: '/datasets' },
  { name: 'evaluation', label: '模型评估', icon: 'chart', to: '/evaluation' },
]
const researchMenuOpen = ref(false)

watch(
  () => route.name,
  (name) => {
    researchMenuOpen.value = researchNavigation.some((item) => item.name === name)
  },
  { immediate: true },
)

const pageTitle = computed(() => route.meta.title || 'PolypLab')
const pageDescription = computed(() => route.meta.description || '息肉分割跨数据集泛化平台')

function closeMenu() {
  mobileMenuOpen.value = false
}
</script>

<template>
  <div class="app-shell" :class="{ 'page-is-hidden': !pageVisible }">
    <div v-if="mobileMenuOpen" class="sidebar-backdrop" aria-hidden="true" @click="closeMenu"></div>
    <aside class="sidebar" :class="{ 'is-open': mobileMenuOpen }">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true"><span></span><span></span><span></span></div>
        <div>
          <strong>PolypLab <sup>AI</sup></strong
          ><small>Clinical Research Studio</small>
        </div>
        <button class="icon-button sidebar-close" aria-label="关闭导航" @click="closeMenu">
          <AppIcon name="close" :size="20" />
        </button>
      </div>
      <div class="project-selector">
        <div class="project-selector__icon">PG</div>
        <div><span>当前项目</span><strong>Generalization</strong></div>
        <span class="project-version">v1</span>
      </div>
      <nav class="main-nav" aria-label="主导航">
        <span class="nav-heading">首页</span>
        <RouterLink :to="{ name: 'prediction' }" class="nav-link" @click="closeMenu">
          <AppIcon name="scan" :size="19" /><span>息肉识别</span
          ><AppIcon name="arrow" class="nav-arrow" :size="15" />
        </RouterLink>
        <button
          class="nav-link research-toggle"
          type="button"
          :aria-expanded="researchMenuOpen"
          aria-controls="research-navigation"
          @click="researchMenuOpen = !researchMenuOpen"
        >
          <AppIcon name="grid" :size="19" /><span>研究与方法</span>
          <AppIcon name="chevron" class="research-chevron" :size="16" />
        </button>
        <div v-show="researchMenuOpen" id="research-navigation" class="research-navigation">
          <RouterLink
            v-for="item in researchNavigation"
            :key="item.name"
            :to="item.to"
            class="nav-link"
            @click="closeMenu"
          >
            <AppIcon :name="item.icon" :size="18" /><span>{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>
      <div class="sidebar-note">
        <div class="sidebar-note__top"><span class="live-dot"></span><span>研究环境</span></div>
        <strong>本地推理 · U-Net</strong><small>仅用于科研，不用于临床诊断</small>
      </div>
      <div class="sidebar-footer">
        <div class="avatar">R</div>
        <div><strong>Researcher</strong><span>项目管理员</span></div>
        <AppIcon name="more" :size="18" />
      </div>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <div class="topbar__title">
          <button
            class="icon-button menu-button"
            aria-label="打开导航"
            @click="mobileMenuOpen = true"
          >
            <AppIcon name="menu" :size="22" />
          </button>
          <div>
            <h1>{{ pageTitle }}</h1>
            <p>{{ pageDescription }}</p>
          </div>
        </div>
        <div class="topbar__actions">
          <div class="appearance-controls">
            <label class="theme-picker">
              <span class="theme-swatch" aria-hidden="true"></span>
              <select v-model="theme" aria-label="主题配色">
                <option v-for="item in themes" :key="item.id" :value="item.id">
                  {{ item.name }}
                </option>
              </select>
            </label>
            <button
              class="motion-toggle"
              :aria-label="motionEnabled ? '关闭动效' : '开启动效'"
              :aria-pressed="motionEnabled"
              @click="motionEnabled = !motionEnabled"
            >
              <AppIcon :name="motionEnabled ? 'activity' : 'pause'" :size="16" />
              <span>动效{{ motionEnabled ? '已开' : '已关' }}</span>
            </button>
          </div>
          <RouterLink
            v-if="route.name !== 'prediction'"
            class="button button--primary topbar-predict"
            :to="{ name: 'prediction' }"
          >
            <AppIcon name="upload" :size="18" /> 上传图片识别
          </RouterLink>

          <a
            class="icon-button"
            href="https://github.com/ababaC1225/polyp-seg-generalization"
            target="_blank"
            rel="noopener"
            aria-label="打开 GitHub 仓库"
            ><AppIcon name="github" :size="19"
          /></a>
        </div>
      </header>
      <div class="page-container">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in"
            ><component :is="Component" :key="route.path"
          /></Transition>
        </RouterView>
      </div>
    </main>
  </div>
</template>
