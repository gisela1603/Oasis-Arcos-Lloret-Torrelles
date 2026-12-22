<script setup>
import { RouterLink } from 'vue-router'
import DreamAmbientBackground from '../components/DreamAmbientBackground.vue'
</script>

<template>
  <section class="dream-result-page" aria-label="Sueño">
    <DreamAmbientBackground :entry-animation="true" />
    <RouterLink class="home-button" to="/">Volver al inicio</RouterLink>
  </section>
</template>

<style scoped>
.dream-result-page {
  position: relative;
  z-index: 1;
  min-height: 100vh;
}

.home-button {
  position: absolute;
  bottom: 1.25rem;
  left: 50%;
  padding: 0.55rem 0.9rem;
  border: 1px solid rgb(255 255 255 / 35%);
  border-radius: 999px;
  color: #51465f;
  background: rgb(255 255 255 / 28%);
  font-size: 0.75rem;
  text-decoration: none;
  transform: translateX(-50%);
  transition: background 180ms ease, transform 180ms ease;
}

.home-button:hover {
  color: #51465f;
  background: rgb(255 255 255 / 42%);
  transform: translateX(-50%) translateY(-2px);
}

.home-button:focus-visible {
  outline: 2px solid #ab8bc8;
  outline-offset: 4px;
}
</style>
