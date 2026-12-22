<script setup>
import MoonPhaseCard from './MoonPhaseCard.vue'

defineProps({
  variant: {
    type: String,
    default: 'dream',
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  icon: {
    type: String,
    default: '✧',
  },
})
</script>

<template>
  <article class="final-result-card" :class="`final-result-card--${variant}`">
    <div class="final-result-icon" aria-hidden="true">{{ icon }}</div>

    <div class="final-result-copy">
      <p class="final-result-eyebrow">El sueño te ha encontrado</p>
      <h1 class="display-dream final-result-title">{{ title }}</h1>
      <p v-if="description" class="final-result-description">{{ description }}</p>
    </div>

    <MoonPhaseCard compact :variant="variant" class="final-result-moon" />

    <div v-if="$slots.default" class="final-result-action">
      <slot />
    </div>
  </article>
</template>

<style scoped>
.final-result-card {
  display: grid;
  width: min(82vw, 440px);
  place-items: center;
  padding: clamp(1rem, 3vw, 1.65rem);
  border: 1px solid rgb(255 255 255 / 55%);
  border-radius: 24px;
  text-align: center;
  backdrop-filter: blur(18px);
  box-shadow: 0 24px 70px rgb(66 48 82 / 16%);
}

.final-result-card--dream {
  color: #51465f;
  background:
    radial-gradient(circle at 50% 0%, rgb(255 255 255 / 78%), transparent 58%),
    rgb(239 229 246 / 84%);
}

.final-result-card--nightmare {
  border-color: rgb(221 199 238 / 34%);
  color: #f8f3fb;
  background:
    radial-gradient(circle at 50% 0%, rgb(151 119 168 / 28%), transparent 56%),
    rgb(43 34 51 / 88%);
  box-shadow: 0 24px 70px rgb(18 11 25 / 32%);
}

.final-result-icon {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  margin-bottom: 0.75rem;
  border: 1px solid rgb(151 123 174 / 32%);
  border-radius: 50%;
  color: #806895;
  background: rgb(255 255 255 / 38%);
  font-size: 1.35rem;
}

.final-result-card--nightmare .final-result-icon {
  border-color: rgb(221 199 238 / 42%);
  color: #dac1e9;
  background: rgb(125 94 145 / 38%);
}

.final-result-copy {
  width: 100%;
}

.final-result-eyebrow {
  margin: 0 0 0.65rem;
  color: #9a80ae;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.final-result-card--nightmare .final-result-eyebrow {
  color: #c7add8;
}

.final-result-title {
  max-width: 480px;
  margin: 0 auto;
  color: inherit;
  font-size: clamp(1.85rem, 4.5vw, 3rem);
  line-height: 1.02;
}

.final-result-card--nightmare .final-result-title {
  color: #c7a4df;
  text-shadow: 0 4px 22px rgb(18 11 25 / 42%);
}

.final-result-description {
  max-width: 440px;
  margin: 0.75rem auto 0;
  color: #797184;
  font-size: 0.92rem;
  line-height: 1.65;
}

.final-result-card--nightmare .final-result-description {
  color: #ddd3e4;
}

.final-result-moon {
  margin-top: 0.9rem;
}

.final-result-action {
  margin-top: 0.85rem;
}

@media (max-width: 575.98px) {
  .final-result-card {
    width: min(92vw, 560px);
    padding: 1.35rem;
  }

  .final-result-icon {
    width: 48px;
    height: 48px;
  }

  .final-result-title {
    font-size: clamp(2rem, 11vw, 3rem);
  }
}
</style>
