<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import dreamAmbientImage from '../assets/dream-ambient.png'

const props = defineProps({
  /** URL de la ilustración de "sueño bonito" (opcional; si no se pasa, se usa el fondo pastel procedural) */
  imageSrc: {
    type: String,
    default: dreamAmbientImage,
  },
  /** Intensidad del movimiento suave (0 = pausado, 1 = por defecto) */
  intensity: {
    type: Number,
    default: 1,
  },
  /** Respeta prefers-reduced-motion y permite toggle de accesibilidad */
  reducedMotion: {
    type: Boolean,
    default: false,
  },
  entryAnimation: {
    type: Boolean,
    default: false,
  },
})

const canvasRef = ref(null)
const systemReducedMotion = ref(false)
const entryActive = ref(props.entryAnimation)
const isEntering = computed(() => entryActive.value && !props.reducedMotion && !systemReducedMotion.value)
let rafId = 0
let mediaQuery = null

const updateSystemMotion = () => {
  systemReducedMotion.value = Boolean(mediaQuery?.matches)
}

const finishEntryAnimation = (event) => {
  if (event.animationName === 'dream-portal-open') entryActive.value = false
}

onMounted(() => {
  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  updateSystemMotion()
  mediaQuery.addEventListener('change', updateSystemMotion)

  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')

  let width = 0
  let height = 0
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    width = Math.max(1, rect.width)
    height = Math.max(1, rect.height)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  resize()
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)

  const sparkles = Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    r: 0.9 + (i % 4) * 0.65,
    speed: 0.008 + (i % 5) * 0.003,
    phase: i * 1.17,
    drift: (i % 2 === 0 ? 1 : -1) * (0.004 + (i % 3) * 0.002),
  }))

  const render = (now) => {
    const isPaused = props.reducedMotion || systemReducedMotion.value
    const t = isPaused ? 0 : now * 0.00035 * props.intensity

    ctx.clearRect(0, 0, width, height)

    // Capas de luz pastel que derivan suavemente sobre la ilustración
    const orbs = [
      { x: 0.22 + Math.sin(t * 0.8) * 0.05, y: 0.35 + Math.cos(t * 0.6) * 0.04, r: 0.45, color: 'rgba(255, 214, 186, 0.22)' },
      { x: 0.72 + Math.cos(t * 0.7) * 0.05, y: 0.42 + Math.sin(t * 0.5) * 0.05, r: 0.5, color: 'rgba(198, 236, 232, 0.20)' },
      { x: 0.52 + Math.sin(t * 0.5 + 1.4) * 0.06, y: 0.75 + Math.cos(t * 0.4) * 0.04, r: 0.48, color: 'rgba(235, 196, 224, 0.18)' },
    ]

    for (const orb of orbs) {
      const cx = orb.x * width
      const cy = orb.y * height
      const radius = orb.r * Math.max(width, height)
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
      grad.addColorStop(0, orb.color)
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)
    }

    // Destellos flotantes muy sutiles
    for (const s of sparkles) {
      const px = ((s.x + t * s.drift * 8) % 1 + 1) % 1 * width
      const py = ((s.y - t * s.speed * 6) % 1 + 1) % 1 * height
      const alpha = isPaused
        ? 0.25
        : 0.14 + 0.35 * (0.5 + 0.5 * Math.sin(now * 0.002 + s.phase))

      ctx.beginPath()
      ctx.arc(px, py, s.r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 252, 245, ${alpha.toFixed(3)})`
      ctx.fill()
    }

    rafId = window.requestAnimationFrame(render)
  }

  rafId = window.requestAnimationFrame(render)

  onBeforeUnmount(() => {
    window.cancelAnimationFrame(rafId)
    resizeObserver.disconnect()
    mediaQuery?.removeEventListener('change', updateSystemMotion)
  })
})

watch(() => props.reducedMotion, () => {
  // El loop lee props.reducedMotion en cada frame sin reiniciar el canvas
})
</script>

<template>
  <div
    class="oasis-dream-bg"
    :class="{
      'is-reduced': reducedMotion || systemReducedMotion,
      'is-entering': isEntering,
    }"
    aria-hidden="true"
  >
    <!-- Capa base: ilustración de sueño bonito con deriva y respiro mínimos -->
    <div
      v-if="imageSrc"
      class="oasis-dream-bg__image"
      :style="{ backgroundImage: `url(${imageSrc})` }"
      @animationend="finishEntryAnimation"
    />
    <div v-else class="oasis-dream-bg__fallback" @animationend="finishEntryAnimation" />

    <!-- Velo de transición heredado del fondo de preguntas (lavanda/marfil suave) -->
    <div class="oasis-dream-bg__veil" />

    <!-- Partículas y halos suaves -->
    <canvas ref="canvasRef" class="oasis-dream-bg__canvas" />
  </div>
</template>

<style scoped>
.oasis-dream-bg {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.oasis-dream-bg__image,
.oasis-dream-bg__fallback {
  position: absolute;
  inset: -6%;
  background-size: cover;
  background-position: center;
  transform-origin: center;
  animation: oasis-dream-breathe 26s ease-in-out infinite alternate;
  will-change: transform;
}

.oasis-dream-bg.is-entering .oasis-dream-bg__image,
.oasis-dream-bg.is-entering .oasis-dream-bg__fallback {
  --dream-open-start-transform: scale(0.92);
  --dream-open-start-filter: blur(8px) brightness(1.05);
  --dream-open-start-opacity: 0.35;
  --dream-open-end-transform: translate3d(-1.5%, -1%, 0) scale(1.04);
  --dream-open-end-filter: blur(0) brightness(1);
  --dream-open-end-opacity: 1;
  animation: dream-portal-open 2.1s ease-in-out both;
}

.oasis-dream-bg__fallback {
  background: radial-gradient(circle at 20% 25%, #fde5d2, transparent 55%),
    radial-gradient(circle at 80% 35%, #d9f0ec, transparent 55%),
    radial-gradient(circle at 55% 85%, #f3d9ea, transparent 60%),
    #f7f3f9;
}

.oasis-dream-bg__veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(247, 243, 250, 0.24) 0%,
    rgba(255, 248, 244, 0.06) 55%,
    rgba(244, 241, 249, 0.2) 100%
  );
  animation: oasis-veil-shift 18s ease-in-out infinite alternate;
}

.oasis-dream-bg__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.oasis-dream-bg.is-reduced .oasis-dream-bg__image,
.oasis-dream-bg.is-reduced .oasis-dream-bg__fallback,
.oasis-dream-bg.is-reduced .oasis-dream-bg__veil {
  animation: none;
  transform: none;
}

.oasis-dream-bg.is-reduced.is-entering .oasis-dream-bg__image,
.oasis-dream-bg.is-reduced.is-entering .oasis-dream-bg__fallback {
  animation: none;
}

@keyframes oasis-dream-breathe {
  0% {
    transform: translate3d(-1.5%, -1%, 0) scale(1.04);
  }
  50% {
    transform: translate3d(1.2%, 0.8%, 0) scale(1.07);
  }
  100% {
    transform: translate3d(1.8%, -1.2%, 0) scale(1.05);
  }
}

@keyframes oasis-veil-shift {
  0% {
    opacity: 0.55;
  }
  100% {
    opacity: 0.9;
  }
}

@media (prefers-reduced-motion: reduce) {
  .oasis-dream-bg__image,
  .oasis-dream-bg__fallback,
  .oasis-dream-bg__veil {
    animation: none;
    transform: none;
  }
}
</style>
