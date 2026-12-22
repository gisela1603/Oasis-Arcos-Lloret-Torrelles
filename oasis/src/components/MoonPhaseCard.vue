<script setup>
import { onMounted, ref } from 'vue'

defineProps({
  compact: {
    type: Boolean,
    default: false,
  },
  variant: {
    type: String,
    default: 'dream',
  },
})

const moonPhase = ref('')
const moonIllumination = ref('')

const moonPhaseNames = {
  'New Moon': 'Luna nueva',
  'Waxing Crescent': 'Luna creciente',
  'First Quarter': 'Cuarto creciente',
  'Waxing Gibbous': 'Luna gibosa creciente',
  'Full Moon': 'Luna llena',
  'Waning Gibbous': 'Luna gibosa menguante',
  'Third Quarter': 'Cuarto menguante',
  'Last Quarter': 'Cuarto menguante',
  'Waning Crescent': 'Luna menguante',
}
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    const today = new Date()
    const date = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-')

    const url = `https://aa.usno.navy.mil/api/rstt/oneday?date=${date}&coords=41.7000,2.8398&tz=1`
    const response = await fetch(url)

    if (!response.ok) throw new Error('Moon phase request failed')

    const data = await response.json()
    const currentPhase = data.properties.data.curphase
    moonPhase.value = moonPhaseNames[currentPhase] || currentPhase
    moonIllumination.value = data.properties.data.fracillum
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <aside
    class="moon-phase-card"
    :class="[
      { 'moon-phase-card--compact': compact },
      `moon-phase-card--${variant}`,
    ]"
    aria-live="polite"
  >
    <span class="moon-symbol" aria-hidden="true">☾</span>
    <div>
      <span class="moon-label">Fase lunar actual</span>
      <p v-if="loading" class="moon-value">Consultando el cielo…</p>
      <p v-else-if="error" class="moon-value">No se pudo consultar la Luna</p>
      <p v-else class="moon-value">
        {{ moonPhase }} · {{ moonIllumination }} iluminada
      </p>
    </div>
  </aside>
</template>

<style scoped>
.moon-phase-card {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  max-width: 360px;
  padding: 0.75rem 1rem;
  border: 1px solid rgb(255 255 255 / 42%);
  border-radius: 14px;
  color: #51465f;
  background: rgb(255 255 255 / 52%);
  backdrop-filter: blur(12px);
  box-shadow: 0 10px 30px rgb(95 75 115 / 10%);
}

.moon-symbol {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  place-items: center;
  border: 1px solid rgb(142 119 162 / 28%);
  border-radius: 50%;
  color: #7a6690;
  background: rgb(242 235 247 / 72%);
  font-size: 1.25rem;
}

.moon-label {
  display: block;
  margin-bottom: 0.12rem;
  color: #81728e;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.moon-value {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.45;
}

.moon-phase-card--compact {
  gap: 0.55rem;
  max-width: 300px;
  padding: 0.48rem 0.75rem;
}

.moon-phase-card--compact .moon-symbol {
  width: 34px;
  height: 34px;
  flex-basis: 34px;
  font-size: 1rem;
}

.moon-phase-card--compact .moon-label {
  font-size: 0.58rem;
}

.moon-phase-card--compact .moon-value {
  font-size: 0.76rem;
}

.moon-phase-card--nightmare {
  border-color: rgb(221 199 238 / 58%);
  color: #f8f3fb;
  background: rgb(43 34 51 / 82%);
  box-shadow: 0 12px 34px rgb(18 11 25 / 24%);
}

.moon-phase-card--nightmare .moon-symbol {
  border-color: rgb(221 199 238 / 48%);
  color: #dcc6ed;
  background: rgb(120 91 143 / 62%);
}

.moon-phase-card--nightmare .moon-label {
  color: #cbb4dc;
}

.moon-phase-card--nightmare .moon-value {
  color: #fff;
}
</style>
