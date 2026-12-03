<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'

const route = useRoute()
const mobileMenuOpen = ref(false)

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
  <div class="app-shell">
    <div class="app-ambient app-ambient--one" aria-hidden="true"></div>
    <div class="app-ambient app-ambient--two" aria-hidden="true"></div>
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
        <div><span>当前项目</span><strong>Generalization v1</strong></div>
        <AppIcon name="chevron" :size="16" />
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
        <strong>本地运行 · GPU Ready</strong><small>仅用于科研，不用于临床诊断</small>
        <div class="compute-meter"><span></span></div>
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
            <span class="page-context">RESEARCH WORKSPACE / {{ pageTitle }}</span>
            <h1>{{ pageTitle }}</h1>
            <p>{{ pageDescription }}</p>
          </div>
        </div>
        <div class="topbar__actions">
          <div class="model-chip"><span>MODEL</span><strong>U-Net · v1</strong></div>
          <RouterLink
            v-if="route.name !== 'prediction'"
            class="button button--primary topbar-predict"
            :to="{ name: 'prediction' }"
          >
            <AppIcon name="upload" :size="18" /> 上传图片识别
          </RouterLink>
          <div class="system-status"><span class="status-dot"></span>系统正常</div>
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
          <Transition name="page" mode="out-in"><component :is="Component" /></Transition>
        </RouterView>
      </div>
    </main>
  </div>
</template>
