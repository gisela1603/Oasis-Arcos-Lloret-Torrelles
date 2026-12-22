<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  imageSrc: {
    type: String,
    default: '',
  },
  intensity: {
    type: Number,
    default: 1,
  },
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
let mediaQuery
let resizeObserver

const updateSystemMotion = () => {
  systemReducedMotion.value = Boolean(mediaQuery?.matches)
}

const finishEntryAnimation = (event) => {
  if (event.animationName === 'nightmare-entry-glitch') entryActive.value = false
}

onMounted(() => {
  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  updateSystemMotion()
  mediaQuery.addEventListener('change', updateSystemMotion)

  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return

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
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)

  const particles = Array.from({ length: 45 }, (_, index) => ({
    x: Math.random(),
    y: Math.random(),
    size: 0.6 + Math.random() * 1.4,
    speedY: 0.012 + (index % 4) * 0.008,
    speedX: (Math.random() - 0.5) * 0.015,
    phase: Math.random() * Math.PI * 2,
    type: index % 5 === 0 ? 'glitch-red' : index % 5 === 1 ? 'toxic-teal' : 'ash',
  }))

  const render = (now) => {
    const isPaused = props.reducedMotion || systemReducedMotion.value
    const time = isPaused ? 0 : now * 0.00045 * props.intensity

    ctx.clearRect(0, 0, width, height)

    const shadowOrbs = [
      { x: 0.5 + Math.sin(time * 0.5) * 0.08, y: 0.5 + Math.cos(time * 0.4) * 0.06, r: 0.6, color: 'rgba(15, 8, 20, 0.45)' },
      { x: 0.3 + Math.cos(time * 0.6) * 0.1, y: 0.4 + Math.sin(time * 0.5) * 0.08, r: 0.55, color: 'rgba(38, 12, 28, 0.35)' },
      { x: 0.7 + Math.sin(time * 0.4 + 1.2) * 0.1, y: 0.6 + Math.cos(time * 0.7) * 0.08, r: 0.5, color: 'rgba(12, 30, 28, 0.28)' },
    ]

    for (const orb of shadowOrbs) {
      const centerX = orb.x * width
      const centerY = orb.y * height
      const radius = orb.r * Math.max(width, height)
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius)
      gradient.addColorStop(0, orb.color)
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)
    }

    const flickerAlpha = Math.sin(time * 2.5) * Math.cos(time * 1.8)
    if (flickerAlpha > 0.45 && !isPaused) {
      const glowX = (0.55 + Math.sin(time * 1.2) * 0.15) * width
      const glowY = (0.45 + Math.cos(time * 1.5) * 0.15) * height
      const glow = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, Math.max(width, height) * 0.3)
      glow.addColorStop(0, 'rgba(214, 25, 78, 0.15)')
      glow.addColorStop(0.4, 'rgba(154, 18, 70, 0.05)')
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)
    }

    for (const particle of particles) {
      const x = (((particle.x + Math.sin(time * 1.5 + particle.phase) * 0.02 + time * particle.speedX) % 1) + 1) % 1 * width
      const y = (((particle.y - time * particle.speedY) % 1) + 1) % 1 * height
      let color = 'rgba(110, 105, 120, 0.3)'
      let glow = 0

      if (particle.type === 'glitch-red') {
        const pulse = 0.2 + 0.6 * Math.max(0, Math.sin(time * 3.5 + particle.phase))
        color = `rgba(224, 30, 80, ${pulse.toFixed(2)})`
        glow = 2
      } else if (particle.type === 'toxic-teal') {
        const pulse = 0.15 + 0.5 * Math.max(0, Math.sin(time * 2.1 + particle.phase))
        color = `rgba(45, 138, 118, ${pulse.toFixed(2)})`
        glow = 1.5
      } else {
        const alpha = isPaused ? 0.25 : 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(time * 1.2 + particle.phase))
        color = `rgba(160, 150, 170, ${alpha.toFixed(2)})`
      }

      ctx.beginPath()
      ctx.arc(x, y, particle.size + glow * 0.4, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
    }

    rafId = window.requestAnimationFrame(render)
  }

  rafId = window.requestAnimationFrame(render)
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(rafId)
  resizeObserver?.disconnect()
  mediaQuery?.removeEventListener('change', updateSystemMotion)
})
</script>

<template>
  <div
    class="oasis-nightmare-bg"
    :class="{
      'is-reduced': reducedMotion || systemReducedMotion,
      'is-entering': isEntering,
    }"
    aria-hidden="true"
  >
    <div
      v-if="imageSrc"
      class="oasis-nightmare-bg__image"
      :style="{ backgroundImage: `url(${imageSrc})` }"
      @animationend="finishEntryAnimation"
    />
    <div v-else class="oasis-nightmare-bg__fallback" @animationend="finishEntryAnimation" />
    <div class="oasis-nightmare-bg__veil" />
    <canvas ref="canvasRef" class="oasis-nightmare-bg__canvas" />
  </div>
</template>

<style scoped>
.oasis-nightmare-bg {
  position: fixed;
  z-index: 0;
  overflow: hidden;
  background-color: #08040a;
  inset: 0;
  pointer-events: none;
}

.oasis-nightmare-bg__image,
.oasis-nightmare-bg__fallback {
  position: absolute;
  inset: -8%;
  background-position: center;
  background-size: cover;
  transform-origin: center;
  animation: oasis-nightmare-churn 32s ease-in-out infinite alternate;
  filter: contrast(1.06) brightness(0.92);
  will-change: transform, filter;
}

.oasis-nightmare-bg.is-entering .oasis-nightmare-bg__image,
.oasis-nightmare-bg.is-entering .oasis-nightmare-bg__fallback {
  animation:
    oasis-nightmare-churn 32s ease-in-out infinite alternate,
    nightmare-entry-glitch 1.5s steps(1, end) both;
}

.oasis-nightmare-bg.is-entering .oasis-nightmare-bg__image::after,
.oasis-nightmare-bg.is-entering .oasis-nightmare-bg__fallback::after {
  position: absolute;
  background: repeating-linear-gradient(
    to bottom,
    transparent 0 18%,
    rgb(198 188 212 / 18%) 18.2% 18.6%,
    transparent 19% 38%
  );
  content: '';
  inset: 0;
  pointer-events: none;
  animation: nightmare-entry-bands 1.5s steps(1, end) both;
}

.oasis-nightmare-bg__fallback {
  background:
    radial-gradient(circle at 50% 50%, #150a1c, #0a040d 70%),
    radial-gradient(circle at 20% 30%, #2b0818, transparent 50%),
    radial-gradient(circle at 80% 70%, #081a17, transparent 50%);
}

.oasis-nightmare-bg__veil {
  position: absolute;
  background: linear-gradient(135deg, rgb(10 4 15 / 45%), rgb(15 6 20 / 15%) 50%, rgb(5 2 8 / 55%));
  inset: 0;
  mix-blend-mode: multiply;
  animation: oasis-veil-pulse 22s ease-in-out infinite alternate;
}

.oasis-nightmare-bg__canvas {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  mix-blend-mode: screen;
}

.oasis-nightmare-bg.is-reduced .oasis-nightmare-bg__image,
.oasis-nightmare-bg.is-reduced .oasis-nightmare-bg__fallback,
.oasis-nightmare-bg.is-reduced .oasis-nightmare-bg__veil {
  animation: none;
  transform: none;
  filter: none;
}

.oasis-nightmare-bg.is-reduced.is-entering .oasis-nightmare-bg__image,
.oasis-nightmare-bg.is-reduced.is-entering .oasis-nightmare-bg__fallback {
  animation: none;
}

@keyframes nightmare-entry-glitch {
  0%,
  100% {
    translate: 0;
    filter: contrast(1.06) brightness(0.92);
  }
  12% {
    translate: -0.45% 0;
    filter: contrast(1.1) brightness(1);
  }
  18% {
    translate: 0.35% 0;
  }
  26% {
    translate: -0.2% 0;
  }
  58% {
    translate: 0.25% 0;
  }
  64% {
    translate: -0.18% 0;
  }
}

@keyframes nightmare-entry-bands {
  0%,
  34%,
  100% {
    opacity: 0;
    translate: 0;
  }
  12%,
  18% {
    opacity: 0.65;
    translate: -0.5% 0;
  }
  58%,
  64% {
    opacity: 0.4;
    translate: 0.4% 0;
  }
}

@keyframes oasis-nightmare-churn {
  0% {
    transform: translate3d(-1.5%, -1.2%, 0) rotate(-0.8deg) scale(1.05);
    filter: contrast(1.03) brightness(0.9);
  }
  50% {
    transform: translate3d(1.4%, 1.2%, 0) rotate(0.6deg) scale(1.08);
    filter: contrast(1.1) brightness(0.95);
  }
  100% {
    transform: translate3d(-1%, 1.6%, 0) rotate(-0.5deg) scale(1.04);
    filter: contrast(1.05) brightness(0.88);
  }
}

@keyframes oasis-veil-pulse {
  0% {
    opacity: 0.6;
  }
  100% {
    opacity: 0.95;
  }
}

@media (prefers-reduced-motion: reduce) {
  .oasis-nightmare-bg__image,
  .oasis-nightmare-bg__fallback,
  .oasis-nightmare-bg__veil {
    animation: none;
    transform: none;
    filter: none;
  }
}
</style>
