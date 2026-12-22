<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  active: {
    type: Boolean,
    default: false,
  },
  imageSrc: {
    type: String,
    default: '',
  },
  durationMs: {
    type: Number,
    default: 2200,
  },
  reducedMotion: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['done'])
const visible = ref(false)
const phase = ref('idle')
const canvasRef = ref(null)
const systemReducedMotion = ref(false)

let mediaQuery
let enterTimer
let leaveTimer
let rafId = 0

const updateSystemMotion = () => {
  systemReducedMotion.value = Boolean(mediaQuery?.matches)
}

function stopTimers() {
  window.clearTimeout(enterTimer)
  window.clearTimeout(leaveTimer)
  window.cancelAnimationFrame(rafId)
}

function runGlitchBurst() {
  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const { width: rectWidth, height: rectHeight } = canvas.getBoundingClientRect()
  const width = Math.max(1, rectWidth)
  const height = Math.max(1, rectHeight)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const shards = Array.from({ length: 22 }, (_, index) => ({
    y: ((index * 47) % 100) / 100,
    height: 2 + (index % 5) * 3.5,
    offset: ((index * 29) % 21 - 10) * 0.03,
    life: 0.35 + (index % 4) * 0.14,
    color: index % 3 === 0 ? '176, 118, 146' : '64, 52, 74',
    alpha: index % 3 === 0 ? 0.20 : 0.26,
  }))
  const sparks = Array.from({ length: 42 }, (_, index) => ({
    angle: (index / 42) * Math.PI * 2 + (index % 4) * 0.09,
    speed: 0.9 + (index % 5) * 0.55,
    size: 1.2 + (index % 3) * 0.9,
    maxLife: 0.65 + (index % 5) * 0.14,
    color: ['186, 118, 148', '108, 152, 140', '198, 188, 212', '198, 188, 212'][index % 4],
  }))

  const start = performance.now()
  const render = (now) => {
    const elapsed = (now - start) / 1000
    ctx.clearRect(0, 0, width, height)
    let anyAlive = false

    for (const shard of shards) {
      const progress = elapsed / shard.life
      if (progress >= 1) continue
      anyAlive = true
      const alpha = (1 - progress) * shard.alpha * (0.45 + 0.55 * Math.sin(now * 0.05))
      const shiftX = Math.sin(now * 0.03 + shard.y * 20) * width * shard.offset
      ctx.fillStyle = `rgba(${shard.color}, ${Math.max(0, alpha).toFixed(3)})`
      ctx.fillRect(shiftX, shard.y * height, width, shard.height)
    }

    const centerX = width * 0.58
    const centerY = height * 0.48
    for (const spark of sparks) {
      const progress = elapsed / spark.maxLife
      if (progress >= 1) continue
      anyAlive = true
      const distance = progress * spark.speed * Math.min(width, height) * 0.24
      const x = centerX + Math.cos(spark.angle) * distance
      const y = centerY + Math.sin(spark.angle) * distance
      const alpha = (1 - progress) * 0.78
      ctx.beginPath()
      ctx.arc(x, y, spark.size * (1 - progress * 0.35), 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${spark.color}, ${alpha.toFixed(3)})`
      ctx.fill()
    }

    if (anyAlive) rafId = window.requestAnimationFrame(render)
  }

  rafId = window.requestAnimationFrame(render)
}

function triggerTransition() {
  stopTimers()
  const reduced = props.reducedMotion || systemReducedMotion.value
  visible.value = true
  phase.value = 'entering'

  if (reduced) {
    leaveTimer = window.setTimeout(() => {
      phase.value = 'leaving'
      enterTimer = window.setTimeout(() => {
        visible.value = false
        phase.value = 'idle'
        emit('done')
      }, 300)
    }, 350)
    return
  }

  window.requestAnimationFrame(runGlitchBurst)
  leaveTimer = window.setTimeout(() => {
    phase.value = 'leaving'
  }, Math.round(props.durationMs * 0.64))
  enterTimer = window.setTimeout(() => {
    visible.value = false
    phase.value = 'idle'
    emit('done')
  }, props.durationMs)
}

watch(
  () => props.active,
  (isActive) => {
    if (isActive) triggerTransition()
  },
  { immediate: true },
)

onMounted(() => {
  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  updateSystemMotion()
  mediaQuery.addEventListener('change', updateSystemMotion)
})

onBeforeUnmount(() => {
  stopTimers()
  mediaQuery?.removeEventListener('change', updateSystemMotion)
})
</script>

<template>
  <div
    v-if="visible"
    class="oasis-nightmare-transition"
    :class="[
      `is-${phase}`,
      { 'is-reduced': reducedMotion || systemReducedMotion },
    ]"
    aria-hidden="true"
  >
    <div class="oasis-nightmare-transition__base" />
    <div
      class="oasis-nightmare-transition__portal"
      :style="imageSrc ? { backgroundImage: `url(${imageSrc})` } : undefined"
    />
    <div class="oasis-nightmare-transition__tear" />
    <div class="oasis-nightmare-transition__vignette" />
    <canvas ref="canvasRef" class="oasis-nightmare-transition__canvas" />
  </div>
</template>

<style scoped>
.oasis-nightmare-transition {
  position: fixed;
  z-index: 50;
  overflow: hidden;
  opacity: 0;
  inset: 0;
  pointer-events: none;
  transition: opacity 0.45s cubic-bezier(0.7, 0, 0.84, 0);
}

.oasis-nightmare-transition.is-entering {
  opacity: 1;
}

.oasis-nightmare-transition.is-leaving {
  opacity: 0;
  transition: opacity 0.75s ease-in;
}

.oasis-nightmare-transition__base {
  position: absolute;
  background: radial-gradient(circle at 50% 45%, #f4eef7 0%, #7d6d88 52%, #2e2936 100%);
  inset: 0;
}

.oasis-nightmare-transition__portal {
  position: absolute;
  background-position: center;
  background-size: cover;
  inset: -14%;
  opacity: 0.25;
  transform: scale(1.34) rotate(3deg);
  filter: blur(14px) contrast(1.06) brightness(1.18) saturate(0.75);
  transition:
    transform 1.45s cubic-bezier(0.65, 0, 0.35, 1),
    filter 1.45s cubic-bezier(0.65, 0, 0.35, 1),
    opacity 0.9s ease-in;
}

.oasis-nightmare-transition.is-entering .oasis-nightmare-transition__portal {
  opacity: 1;
  transform: scale(1.04);
  filter: blur(0) contrast(1.02) brightness(1.08) saturate(0.8);
  animation: nightmare-portal-glitch 2.2s steps(1, end) both;
}

.oasis-nightmare-transition__portal::after {
  position: absolute;
  background: repeating-linear-gradient(
    to bottom,
    transparent 0 12%,
    rgb(118 92 130 / 25%) 12.2% 12.8%,
    transparent 13% 24%
  );
  content: '';
  inset: 0;
  opacity: 0;
  mix-blend-mode: screen;
}

.oasis-nightmare-transition.is-entering .oasis-nightmare-transition__portal::after {
  animation: nightmare-glitch-bands 2.2s steps(1, end) both;
}

.oasis-nightmare-transition.is-leaving .oasis-nightmare-transition__portal {
  opacity: 0.7;
  transform: scale(0.96) rotate(-1.6deg);
  filter: blur(5px) contrast(1.05) brightness(0.92) saturate(0.75);
}

.oasis-nightmare-transition__tear {
  position: absolute;
  background: linear-gradient(125deg, transparent 38%, rgb(168 122 148 / 22%) 49%, rgb(62 74 72 / 36%) 52%, transparent 64%);
  inset: -35%;
  transform: translateX(65%) skewX(-18deg);
  transition: transform 1.25s cubic-bezier(0.85, 0, 0.15, 1);
}

.oasis-nightmare-transition.is-entering .oasis-nightmare-transition__tear {
  transform: translateX(-65%) skewX(-18deg);
  animation: nightmare-tear-sweep 1.8s cubic-bezier(0.85, 0, 0.15, 1) both;
}

.oasis-nightmare-transition__vignette {
  position: absolute;
  background: radial-gradient(circle at 50% 50%, transparent 38%, rgb(42 34 52 / 52%));
  inset: 0;
}

.oasis-nightmare-transition.is-entering .oasis-nightmare-transition__vignette {
  animation: nightmare-vignette-pulse 2.2s ease-in-out both;
}

.oasis-nightmare-transition__canvas {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
}

@keyframes nightmare-portal-glitch {
  0% {
    transform: scale(1.18) translateX(1.2%);
    filter: blur(12px) contrast(1.04) brightness(1.18) saturate(0.75);
  }
  12% {
    transform: scale(1.12) translateX(-1.1%) skewX(-0.7deg);
    filter: blur(1px) contrast(1.08) brightness(1.13) saturate(0.8);
  }
  18% {
    transform: scale(1.1) translateX(0.8%) skewX(0.4deg);
  }
  26% {
    transform: scale(1.08) translateX(-0.55%);
    filter: blur(0) contrast(1.04) brightness(1.1) saturate(0.8);
  }
  31% {
    transform: scale(1.075) translateX(0.45%);
  }
  38%,
  55% {
    transform: scale(1.06) translateX(-0.25%);
    filter: blur(0) contrast(1.02) brightness(1.08) saturate(0.8);
  }
  59% {
    transform: scale(1.06) translateX(0.6%) skewX(-0.35deg);
  }
  63% {
    transform: scale(1.05) translateX(-0.45%);
  }
  68%,
  100% {
    transform: scale(1.04) translateX(0);
    filter: blur(0) contrast(1.02) brightness(1.08) saturate(0.8);
  }
}

@keyframes nightmare-glitch-bands {
  0%,
  36%,
  100% {
    opacity: 0;
    transform: translateX(0);
  }
  12%,
  18% {
    opacity: 0.8;
    transform: translateX(-1.4%);
  }
  56%,
  63% {
    opacity: 0.55;
    transform: translateX(1.1%);
  }
}

@keyframes nightmare-tear-sweep {
  0% {
    transform: translateX(75%) skewX(-18deg);
    opacity: 0;
  }
  18%,
  55% {
    opacity: 1;
  }
  100% {
    transform: translateX(-75%) skewX(-18deg);
    opacity: 0.35;
  }
}

@keyframes nightmare-vignette-pulse {
  0%,
  100% {
    opacity: 0.45;
  }
  48% {
    opacity: 1;
  }
}

.oasis-nightmare-transition.is-reduced .oasis-nightmare-transition__portal,
.oasis-nightmare-transition.is-reduced .oasis-nightmare-transition__tear {
  animation: none;
  transform: none;
  filter: none;
  transition: opacity 0.3s ease;
}

.oasis-nightmare-transition.is-reduced .oasis-nightmare-transition__portal::after {
  animation: none;
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .oasis-nightmare-transition,
  .oasis-nightmare-transition__portal,
  .oasis-nightmare-transition__tear {
    animation: none;
    transform: none;
    filter: none;
    transition: opacity 0.3s ease;
  }

  .oasis-nightmare-transition__portal::after {
    animation: none;
    opacity: 0;
  }
}
</style>
