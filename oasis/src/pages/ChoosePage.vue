<script setup>
import { computed, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { addDreamScore, dreamState, moods } from '../state/dream'
import { getChoiceImages } from '../state/choiceImages'
import oasisData from '../data/oasisData.json'

const route = useRoute()
const router = useRouter()
const isJourneyRoute = computed(() => route.query.route === 'rutaC')
const advanceRoute = inject('advance-random-route')
const choiceImages = getChoiceImages(isJourneyRoute.value ? 'routeC' : 'initial')
const visualChoices = [
  ...oasisData.eleccionVisual,
  { id: 'neutro', tendencia: 'neutro', peso: 0 },
]

function selectMood(choice) {
  if (isJourneyRoute.value) {
    const transition = addDreamScore(choice.peso)
    if (transition) dreamState.transition = transition
    advanceRoute('rutaC')
    return
  }

  if (dreamState.mood) return
  dreamState.mood = choice
  router.replace('/play')
}
</script>

<template>
  <section class="container choose-page">
    <div class="choose-content">
      <div class="choice-row" role="group" aria-label="Elige una forma">
        <div
          v-for="(choice, index) in isJourneyRoute ? visualChoices : moods"
          :key="choice.id"
          class="choice-cell"
        >
          <button
            type="button"
            class="choice-figure"
            :class="{ 'is-selected': !isJourneyRoute && dreamState.mood?.id === choice.id }"
            :aria-pressed="!isJourneyRoute ? dreamState.mood?.id === choice.id : undefined"
            :aria-label="isJourneyRoute ? `Forma ${index + 1}` : choice.title"
            @click="selectMood(choice)"
          >
            <img :src="choiceImages[index]" alt="" class="choice-figure__image" />
          </button>
        </div>
      </div>

    </div>
  </section>
</template>

<style scoped>
.choose-page {
  display: flex;
  align-items: center;
  min-height: 100vh;
  max-width: 1120px;
  padding-top: 4rem;
  padding-bottom: 4rem;
}

.choose-content {
  width: 100%;
  text-align: center;
}

.choice-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.choice-figure {
  display: flex;
  width: min(100%, 220px);
  min-height: 220px;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  transition: transform 220ms ease, filter 220ms ease;
}

.choice-figure:hover {
  transform: translateY(-4px) scale(1.04);
  filter: drop-shadow(0 10px 18px rgb(104 80 129 / 18%));
}

.choice-figure:focus-visible {
  outline: 2px solid #ab8bc8;
  outline-offset: 6px;
  border-radius: 12px;
}

.choice-figure.is-selected {
  filter: drop-shadow(0 10px 18px rgb(104 80 129 / 28%));
}

.choice-figure__image {
  display: block;
  width: auto;
  max-width: 100%;
  max-height: 190px;
  object-fit: contain;
}

@media (max-width: 575.98px) {
  .choose-page {
    padding-top: 2rem;
    padding-bottom: 2rem;
  }

  .choice-row {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: repeat(3, minmax(0, 1fr));
    gap: 0;
    min-height: calc(100svh - 4rem);
  }

  .choice-cell {
    display: grid;
    place-items: center;
  }

  .choice-figure {
    width: min(100%, 220px);
    height: 100%;
    min-height: 0;
  }

  .choice-figure__image {
    max-height: min(170px, 25svh);
  }
}
</style>
