<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import StudioVisual from '@/components/StudioVisual.vue'

const replay = ref(0)

const fileInput = ref(null)
const selectedFile = ref(null)
const previewUrl = ref('')
const threshold = ref(50)
const isDragging = ref(false)
const isPredicting = ref(false)
const apiStatus = ref('checking')
const result = ref(null)
const activeResult = ref('overlay')
const message = ref('')
const error = ref('')

const resultImage = computed(() => {
  if (!result.value) return ''
  if (activeResult.value === 'mask') return result.value.mask_data_url
  if (activeResult.value === 'probability') return result.value.probability_data_url
  return result.value.overlay_data_url
})

const statusText = computed(() => {
  if (isPredicting.value) return '正在识别'
  if (result.value) return '识别完成'
  if (apiStatus.value === 'ready') return '模型已就绪'
  if (apiStatus.value === 'offline') return 'API 未启动'
  if (apiStatus.value === 'missing') return '缺少模型权重'
  return '检查模型中'
})

const statusTone = computed(() => {
  if (isPredicting.value) return 'running'
  if (result.value || apiStatus.value === 'ready') return 'success'
  return 'warning'
})

function chooseFile() {
  fileInput.value?.click()
}

function setFile(file) {
  if (!file || isPredicting.value) return
  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    error.value = '请选择 JPG、JPEG 或 PNG 图像。'
    return
  }
  if (file.size > 20 * 1024 * 1024) {
    error.value = '图像文件不能超过 20 MB。'
    return
  }
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  selectedFile.value = file
  previewUrl.value = URL.createObjectURL(file)
  result.value = null
  message.value = ''
  error.value = ''
  activeResult.value = 'overlay'
}

function handleFile(event) {
  setFile(event.target.files?.[0])
}

function handleDrop(event) {
  isDragging.value = false
  setFile(event.dataTransfer?.files?.[0])
}

async function checkApi() {
  try {
    const response = await fetch('/api/health')
    if (!response.ok) throw new Error('API unavailable')
    const data = await response.json()
    apiStatus.value = data.checkpoint_available ? 'ready' : 'missing'
  } catch {
    apiStatus.value = 'offline'
  }
}

async function runPrediction() {
  if (!selectedFile.value) {
    error.value = '请先在上方上传一张结肠镜图像。'
    return
  }
  isPredicting.value = true
  result.value = null
  message.value = ''
  error.value = ''
  const form = new FormData()
  form.append('image', selectedFile.value)
  form.append('threshold', (threshold.value / 100).toFixed(2))
  try {
    const response = await fetch('/api/predict', { method: 'POST', body: form })
    const data = await response.json()
    if (!response.ok) throw new Error(data.detail || '识别失败')
    result.value = data
    message.value = `识别完成：模型在 ${data.device} 上耗时 ${data.inference_ms} ms。`
    apiStatus.value = 'ready'
  } catch (requestError) {
    error.value =
      requestError.message === 'Failed to fetch'
        ? '无法连接推理 API。请先启动 Python 后端服务。'
        : requestError.message
  } finally {
    isPredicting.value = false
  }
}

function reset() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  selectedFile.value = null
  previewUrl.value = ''
  result.value = null
  message.value = ''
  error.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

onMounted(checkApi)
onBeforeUnmount(() => previewUrl.value && URL.revokeObjectURL(previewUrl.value))
</script>

<template>
  <div class="page-stack prediction-page">
    <section class="prediction-callout motion-hero">
      <div>
        <h2>从一张图像，<br />看见<span class="heading-accent">更清晰的边界。</span></h2>
        <p>
          上传结肠镜图像，让 U-Net 为你呈现息肉区域。<br
            class="desktop-break"
          />原图、掩膜与概率，尽在同一工作台。
        </p>
      </div>
      <div class="hero-artwork">
        <StudioVisual :replay="replay" />
        <button class="replay-motion" @click="replay++">
          <AppIcon name="refresh" :size="14" />重播动效
        </button>
      </div>
      <div class="hero-bottom">
        <span><AppIcon name="scan" :size="16" /> U-Net Baseline</span
        ><span>352 × 352 输入 <span aria-hidden="true">/</span> 原图尺寸输出</span>
      </div>
    </section>

    <section class="prediction-steps">
      <div :class="{ 'is-active': !selectedFile, 'is-complete': selectedFile }">
        <i>1</i><span><strong>上传图像</strong><small>JPG / PNG</small></span>
      </div>
      <b></b>
      <div :class="{ 'is-active': selectedFile && !result, 'is-complete': result }">
        <i>2</i><span><strong>模型推理</strong><small>U-Net Baseline</small></span>
      </div>
      <b></b>
      <div :class="{ 'is-active': result }">
        <i>3</i><span><strong>查看结果</strong><small>Mask & Overlay</small></span>
      </div>
    </section>

    <section class="prediction-workspace">
      <article class="panel upload-panel">
        <div class="panel-heading">
          <div>
            <h3>原始图像 <span class="panel-subtitle">Input</span></h3>
          </div>
          <button v-if="selectedFile" class="text-button" :disabled="isPredicting" @click="reset">
            重新选择
          </button>
        </div>
        <input
          ref="fileInput"
          type="file"
          accept="image/png,image/jpeg"
          hidden
          @change="handleFile"
        />
        <button
          v-if="!previewUrl"
          class="drop-zone"
          :class="{ 'is-dragging': isDragging }"
          type="button"
          @click="chooseFile"
          @dragenter.prevent="isDragging = true"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleDrop"
        >
          <span class="upload-art" aria-hidden="true">
            <svg viewBox="0 0 120 104" fill="none">
              <rect
                x="22"
                y="13"
                width="66"
                height="78"
                rx="9"
                transform="rotate(-12 22 13)"
                fill="#eeebf8"
                stroke="#d8d0ef"
              />
              <rect x="33" y="15" width="66" height="78" rx="9" fill="white" stroke="#c9bfdf" />
              <rect x="44" y="27" width="44" height="38" rx="4" fill="#f1edf9" />
              <path
                d="m47 58 12-13 9 8 7-6 10 11"
                stroke="#8a72b8"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle cx="76" cy="37" r="4" fill="#b8a5dc" />
              <path
                d="M45 76h30M45 82h20"
                stroke="#d0c7df"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <strong>点击或拖拽图片到这里</strong>
          <p>支持 JPG、JPEG、PNG，单张最大 20 MB</p>
          <span class="upload-link">选择本地图片 <AppIcon name="arrow" :size="16" /></span>
        </button>
        <div v-else class="image-preview" :class="{ 'is-scanning': isPredicting }">
          <img :src="previewUrl" :alt="selectedFile.name" />
          <span v-if="isPredicting" class="image-scan-line" aria-hidden="true"></span>
          <div>
            <AppIcon name="image" :size="22" /><span>{{ selectedFile.name }}</span
            ><small>{{ (selectedFile.size / 1024).toFixed(1) }} KB</small>
          </div>
        </div>
        <div class="prediction-actions">
          <button
            class="button button--primary predict-button"
            :disabled="!selectedFile || isPredicting"
            @click="runPrediction"
          >
            <AppIcon :name="isPredicting ? 'activity' : 'scan'" :size="22" />{{
              isPredicting ? '正在识别…' : '开始识别图片'
            }}
          </button>
          <details class="prediction-settings">
            <summary>高级设置</summary>
            <div class="prediction-settings__fields">
              <p>推理模型：U-Net Baseline · Best</p>
              <label for="prediction-threshold">
                二值化阈值 <strong>{{ (threshold / 100).toFixed(2) }}</strong>
              </label>
              <input
                id="prediction-threshold"
                v-model="threshold"
                type="range"
                min="5"
                max="95"
                :disabled="isPredicting"
              />
              <p>调整后需重新识别，默认值为 0.50。</p>
            </div>
          </details>
        </div>
      </article>

      <article
        class="panel result-panel"
        :class="{ 'has-result': result, 'is-processing': isPredicting }"
        :aria-busy="isPredicting"
      >
        <div class="panel-heading">
          <div>
            <h3>分割结果 <span class="panel-subtitle">Output</span></h3>
          </div>
          <span class="status-pill" :class="`is-${statusTone}`">{{ statusText }}</span>
        </div>
        <div v-if="isPredicting" class="result-loading">
          <div class="scan-preview" aria-hidden="true">
            <img :src="previewUrl" alt="" /><span class="image-scan-line"></span>
            <span class="scan-corners"></span>
          </div>
          <strong
            >模型正在识别图像<span class="processing-dots"><i></i><i></i><i></i></span
          ></strong>
          <p>首次识别需要加载模型，请稍候。</p>
        </div>
        <div v-else-if="result" class="prediction-result">
          <div class="result-tabs">
            <button
              :aria-pressed="activeResult === 'overlay'"
              :class="{ active: activeResult === 'overlay' }"
              @click="activeResult = 'overlay'"
            >
              叠加图
            </button>
            <button
              :aria-pressed="activeResult === 'mask'"
              :class="{ active: activeResult === 'mask' }"
              @click="activeResult = 'mask'"
            >
              二值掩膜
            </button>
            <button
              :aria-pressed="activeResult === 'probability'"
              :class="{ active: activeResult === 'probability' }"
              @click="activeResult = 'probability'"
            >
              概率图
            </button>
          </div>
          <Transition name="result-reveal" mode="out-in">
            <img :key="activeResult" :src="resultImage" alt="息肉分割识别结果" />
          </Transition>
          <div class="result-metrics">
            <div>
              <span>检测区域占比</span
              ><strong>{{ (result.foreground_fraction * 100).toFixed(2) }}%</strong>
            </div>
            <div>
              <span>推理耗时</span><strong>{{ result.inference_ms }} ms</strong>
            </div>
            <div>
              <span>原图尺寸</span><strong>{{ result.width }} × {{ result.height }}</strong>
            </div>
          </div>
        </div>
        <div v-else class="result-empty">
          <div class="viewfinder" :class="{ 'is-ready': selectedFile }" aria-hidden="true">
            <span></span><span></span><span></span><span></span>
            <AppIcon name="scan" :size="36" />
          </div>
          <strong>{{
            selectedFile ? '图像已准备，等待识别' : '你的下一张图像，从这里看清'
          }}</strong>
          <p>识别完成后，在这里探索模型描绘的边界。</p>
          <div class="output-legend">
            <span>叠加图</span><span>二值掩膜</span><span>概率图</span>
          </div>
        </div>
      </article>
    </section>

    <p v-if="message" class="inline-message is-success" role="status">
      <AppIcon name="check" :size="20" /> {{ message }}
    </p>
    <p v-if="error" class="inline-message is-error" role="alert">
      <AppIcon name="activity" :size="20" /> {{ error }}
    </p>
    <p class="clinical-note">
      本功能仅用于科研实验与算法验证，输出结果不可用于临床诊断或医疗决策。
    </p>
    <details class="panel research-details">
      <summary>了解模型与训练方法</summary>
      <p>想了解模型如何训练、使用了哪些数据，或查看评估结果？可按需进入以下页面。</p>
      <div class="research-links">
        <RouterLink class="button button--ghost" to="/training">训练方法</RouterLink>
        <RouterLink class="button button--ghost" to="/datasets">数据集与划分</RouterLink>
        <RouterLink class="button button--ghost" to="/evaluation">模型评估</RouterLink>
        <RouterLink class="button button--ghost" to="/overview">项目概览</RouterLink>
      </div>
    </details>
  </div>
</template>
