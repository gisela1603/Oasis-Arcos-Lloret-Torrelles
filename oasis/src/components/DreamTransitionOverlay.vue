<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  active: {
    type: Boolean,
    default: false,
  },
  imageSrc: {
    type: String,
    default: '',
  },
  variant: {
    type: String,
    default: 'dream',
    validator: (value) => ['dream', 'nightmare'].includes(value),
  },
  durationMs: {
    type: Number,
    default: 3200,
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
let transitionTimer
let rafId = 0

const updateSystemMotion = () => {
  systemReducedMotion.value = Boolean(mediaQuery?.matches)
}

function stopAnimation() {
  window.clearTimeout(transitionTimer)
  window.cancelAnimationFrame(rafId)
}

function runSparkBurst() {
  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return

  const isDream = props.variant === 'dream'
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const { width: rectWidth, height: rectHeight } = canvas.getBoundingClientRect()
  const width = Math.max(1, rectWidth)
  const height = Math.max(1, rectHeight)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const particles = Array.from({ length: isDream ? 28 : 48 }, (_, index) => ({
    angle: (index / (isDream ? 28 : 48)) * Math.PI * 2 + (index % 3) * 0.12,
    speed: isDream ? 0.45 + (index % 5) * 0.16 : 1.4 + (index % 6) * 0.65,
    radius: isDream ? 1 + (index % 3) * 0.55 : 1.5 + (index % 4) * 1.1,
    maxLife: isDream ? 1.8 + (index % 5) * 0.14 : 0.75 + (index % 5) * 0.12,
  }))
  const start = performance.now()
  const colors = props.variant === 'nightmare'
    ? ['224, 30, 80', '45, 138, 118']
    : ['255, 252, 245', '250, 221, 239']

  const render = (now) => {
    const elapsed = (now - start) / 1000
    ctx.clearRect(0, 0, width, height)
    let anyAlive = false

    particles.forEach((particle, index) => {
      const progress = elapsed / particle.maxLife
      if (progress >= 1) return
      anyAlive = true
      const distance = progress * particle.speed * Math.min(width, height) * (isDream ? 0.16 : 0.28)
      const x = width * 0.5 + Math.cos(particle.angle) * distance
      const y = height * 0.5 + Math.sin(particle.angle) * distance
      const alpha = (1 - progress) * (isDream ? 0.42 : 0.85)
      const color = colors[index % colors.length]

      ctx.beginPath()
      ctx.arc(x, y, particle.radius * (1 - progress * 0.4), 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${color}, ${alpha.toFixed(3)})`
      ctx.fill()
    })

    if (anyAlive) rafId = window.requestAnimationFrame(render)
  }

  rafId = window.requestAnimationFrame(render)
}

async function triggerTransition() {
  stopAnimation()
  visible.value = true
  phase.value = 'entering'
  await nextTick()

  const isReduced = props.reducedMotion || systemReducedMotion.value
  const duration = isReduced ? 350 : Math.max(500, props.durationMs)
  const fadeDuration = isReduced ? 250 : 500
  if (!isReduced) runSparkBurst()

  transitionTimer = window.setTimeout(() => {
    phase.value = 'leaving'
    transitionTimer = window.setTimeout(() => {
      visible.value = false
      phase.value = 'idle'
      window.cancelAnimationFrame(rafId)
      emit('done')
    }, fadeDuration)
  }, isReduced ? 0 : duration - fadeDuration)
}

watch(
  () => props.active,
  (active) => {
    if (active) triggerTransition()
  },
)

onMounted(() => {
  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  updateSystemMotion()
  mediaQuery.addEventListener('change', updateSystemMotion)
})

onBeforeUnmount(() => {
  stopAnimation()
  mediaQuery?.removeEventListener('change', updateSystemMotion)
})
</script>

<template>
  <div
    v-if="visible"
    class="dream-transition-overlay"
    :class="[
      `is-${phase}`,
      `is-${variant}`,
      { 'is-reduced': reducedMotion || systemReducedMotion },
    ]"
    aria-hidden="true"
  >
    <div class="dream-transition-overlay__base" />
    <div
      class="dream-transition-overlay__portal"
      :style="imageSrc ? { backgroundImage: `url(${imageSrc})` } : undefined"
    />
    <div class="dream-transition-overlay__beam" />
    <canvas ref="canvasRef" class="dream-transition-overlay__canvas" />
  </div>
</template>

<style scoped>
.dream-transition-overlay {
  position: fixed;
  z-index: 50;
  overflow: hidden;
  opacity: 0;
  inset: 0;
  pointer-events: none;
  transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.dream-transition-overlay.is-entering {
  opacity: 1;
}

.dream-transition-overlay.is-leaving {
  opacity: 0;
  transition: opacity 0.5s ease-out;
}

.dream-transition-overlay__base {
  position: absolute;
  background: radial-gradient(circle at 50% 45%, #fff8f4, #f3ebf7 55%, #e8e2f2);
  inset: 0;
}

.dream-transition-overlay__portal {
  position: absolute;
  background-position: center;
  background-size: cover;
  --dream-open-start-transform: scale(0.88) rotate(-2deg);
  --dream-open-start-filter: blur(10px) brightness(1.06);
  --dream-open-start-opacity: 0.2;
  --dream-open-end-transform: scale(1.06) rotate(2deg);
  --dream-open-end-filter: blur(0) brightness(1.03);
  --dream-open-end-opacity: 0.96;
  inset: -12%;
  opacity: 0.2;
  transform: scale(0.88) rotate(-2deg);
  filter: blur(10px) brightness(1.06);
  transition:
    transform 2.1s ease-in-out,
    filter 2.1s ease-in-out,
    opacity 1.7s ease-in-out;
}

.dream-transition-overlay.is-entering .dream-transition-overlay__portal {
  opacity: 0.96;
  transform: scale(1.06) rotate(2deg);
  filter: blur(0) brightness(1.03);
  animation: dream-portal-open 2.1s ease-in-out both;
}

.dream-transition-overlay.is-leaving .dream-transition-overlay__portal {
  opacity: 0.78;
  transform: scale(1.1);
  filter: blur(3px) brightness(1.04);
}

.dream-transition-overlay__beam {
  position: absolute;
  background: linear-gradient(115deg, transparent 30%, rgb(255 250 240 / 34%) 50%, transparent 70%);
  inset: -30%;
  transform: translateX(-55%) skewX(-12deg);
  transition: transform 2.2s ease-in-out, opacity 2.2s ease-in-out;
  opacity: 0;
}

.dream-transition-overlay.is-entering .dream-transition-overlay__beam {
  transform: translateX(55%) skewX(-12deg);
  animation: dream-beam-sweep 2.2s ease-in-out both;
}

.dream-transition-overlay.is-entering .dream-transition-overlay__base {
  animation: dream-base-pulse 2.2s ease-in-out both;
}

.dream-transition-overlay.is-entering .dream-transition-overlay__canvas {
  animation: dream-spark-glow 2.2s ease-in-out both;
}

@keyframes dream-beam-sweep {
  0% {
    transform: translateX(-55%) skewX(-12deg);
    opacity: 0;
  }
  45% {
    opacity: 0.5;
  }
  100% {
    transform: translateX(55%) skewX(-12deg);
    opacity: 0;
  }
}

@keyframes dream-base-pulse {
  0%,
  100% {
    filter: brightness(1);
  }
  50% {
    filter: brightness(1.05);
  }
}

@keyframes dream-spark-glow {
  0% {
    opacity: 0;
  }
  20%,
  80% {
    opacity: 0.78;
  }
  100% {
    opacity: 0.55;
  }
}

.dream-transition-overlay__canvas {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
}

.dream-transition-overlay.is-nightmare .dream-transition-overlay__base {
  background: radial-gradient(circle at 50% 45%, #24101f, #100914 65%, #08040a);
}

.dream-transition-overlay.is-nightmare .dream-transition-overlay__beam {
  background: linear-gradient(115deg, transparent 32%, rgb(197 37 81 / 42%) 50%, transparent 68%);
  opacity: 1;
}

.dream-transition-overlay.is-reduced .dream-transition-overlay__portal,
.dream-transition-overlay.is-reduced .dream-transition-overlay__beam {
  animation: none;
  transform: none;
  filter: none;
  transition: opacity 0.25s ease;
}

@media (prefers-reduced-motion: reduce) {
  .dream-transition-overlay,
  .dream-transition-overlay__portal,
  .dream-transition-overlay__beam {
    animation: none;
    transform: none;
    filter: none;
    transition: opacity 0.25s ease;
  }
}
</style>
