<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import DreamAmbientBackground from '../components/DreamAmbientBackground.vue'
import MoonPhaseCard from '../components/MoonPhaseCard.vue'

const dreamMessageVisible = ref(false)
let revealTimer

onMounted(() => {
  dreamMessageVisible.value = false
  revealTimer = window.setTimeout(() => {
    dreamMessageVisible.value = true
  }, 1800)
})

onBeforeUnmount(() => {
  window.clearTimeout(revealTimer)
  dreamMessageVisible.value = false
})
</script>

<template>
  <section
    class="dream-result-page"
    aria-label="Escena del sueño"
    tabindex="0"
    data-audio-description="Paisaje abstracto de sueño, con ondas suaves rosa, crema y verde agua, y pequeños destellos luminosos."
  >
    <DreamAmbientBackground :entry-animation="true" />
    <div class="dream-final-message" :class="{ 'is-visible': dreamMessageVisible }">
      <h1 class="display-dream dream-final-title">Has llegado a tu sueño deseado</h1>
      <MoonPhaseCard compact variant="dream" />
    </div>
    <RouterLink class="dream-button final-home-button dream-final-home-button" to="/">
      Volver a soñar <span aria-hidden="true">↻</span>
    </RouterLink>
  </section>
</template>

<style scoped>
.dream-result-page {
  position: relative;
  z-index: 1;
  min-height: 100vh;
}

.dream-final-message {
  position: absolute;
  z-index: 3;
  bottom: 5.25rem;
  left: 50%;
  display: flex;
  width: min(90%, 620px);
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
  text-align: center;
  visibility: hidden;
  opacity: 0;
  filter: blur(18px);
  transform: translateX(-50%) scale(1.04);
  transition:
    opacity 1400ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 1400ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 1400ms cubic-bezier(0.22, 1, 0.36, 1),
    visibility 0ms linear 1400ms;
}

.dream-final-message.is-visible {
  visibility: visible;
  opacity: 1;
  filter: blur(0);
  transform: translateX(-50%) scale(1);
  transition-delay: 0ms;
}

.dream-final-title {
  margin: 0;
  color: #51465f;
  font-size: clamp(2.1rem, 5vw, 4rem);
  line-height: 1.05;
}

.dream-result-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0.68rem 1.1rem;
  border: 1px solid rgb(157 128 178 / 38%);
  border-radius: 999px;
  color: #51465f;
  background: rgb(255 255 255 / 54%);
  font-size: 0.78rem;
  text-decoration: none;
}

.final-home-button {
  position: absolute;
  z-index: 3;
  bottom: 1.25rem;
  left: 50%;
  min-height: 44px;
  padding: 0.68rem 1.1rem;
  transform: translateX(-50%);
  font-size: 0.78rem;
  transition: background 180ms ease, color 180ms ease, transform 180ms ease, box-shadow 180ms ease;
}

.final-home-button:hover {
  transform: translateX(-50%) scale(1.035);
}

.dream-final-home-button {
  border-color: rgb(157 128 178 / 38%);
  color: #51465f;
  background: rgb(255 255 255 / 54%);
}
</style>