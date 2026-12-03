<script setup>
defineProps({ replay: { type: Number, default: 0 } })
</script>

<template>
  <div :key="replay" class="studio-visual" aria-hidden="true">
    <svg viewBox="0 0 460 300" fill="none">
      <g class="visual-back">
        <path d="M56 80 210 30 361 100 207 151Z" fill="var(--art-back)" stroke="var(--art-line)" />
        <path d="m81 82 127-40 128 59-128 40Z" stroke="var(--art-line)" stroke-dasharray="3 5" />
        <path
          d="m108 86 190 0M145 57l110 64M181 45l110 64M110 105l112-36"
          stroke="var(--art-line)"
          opacity=".4"
        />
      </g>
      <g class="visual-middle">
        <path d="m56 137 154-50 151 70-154 51Z" fill="var(--art-middle)" stroke="var(--art-line)" />
        <path
          d="M107 140c35-36 64-17 85-22 45-12 65 6 105 27M114 157c26-28 68-14 92-21 22-7 52-6 79 20M143 167c19-18 46-6 69-13 15-4 33-1 49 8"
          stroke="var(--art-highlight)"
          stroke-width="1.5"
          opacity=".7"
        />
      </g>
      <g class="visual-front">
        <path
          d="m56 194 154-50 151 70-154 51Z"
          fill="var(--art-front)"
          stroke="var(--art-highlight)"
        />
        <path
          class="visual-contour"
          d="M159 195c-16-12 2-28 26-29 15-1 23 9 36 10 22 1 43 11 40 23-3 15-34 22-56 18-16-2-33-10-46-22Z"
          fill="var(--art-fill)"
          stroke="var(--art-highlight)"
          stroke-width="2"
          pathLength="100"
        />
        <path
          d="m77 193 8-3m-2 14-8-4m261 13 8 4m-18 10 8-3"
          stroke="var(--art-highlight)"
          stroke-width="2"
        />
      </g>
      <path
        class="visual-connector"
        d="M362 100h24v113h-24"
        stroke="var(--art-line)"
        stroke-dasharray="3 5"
      />
      <circle class="visual-node" cx="386" cy="157" r="5" fill="var(--art-highlight)" />
      <g class="visual-labels" fill="var(--hero-muted)" font-size="11">
        <text x="30" y="71">INPUT</text>
        <text x="30" y="130">FEATURE</text>
        <text x="30" y="188">MASK</text>
      </g>
    </svg>
    <span class="visual-caption">从像素到边界 · 分割流程示意</span>
  </div>
</template>
