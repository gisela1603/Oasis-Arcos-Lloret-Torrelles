<script setup>
import { useRouter } from 'vue-router'
import { dreamState, places } from '../state/dream'

const router = useRouter()

function selectPlace(place) {
  if (dreamState.place) return
  dreamState.place = place
  router.replace('/choose')
}
</script>

<template>
  <section class="container question-page">
    <div class="question-content">
      <h1 class="display-dream question-title">Pregunta</h1>

      <div class="answer-list" role="group" aria-label="Respuestas de ejemplo">
        <button
          v-for="place in places"
          :key="place.letter"
          class="choice-button answer-button"
          :class="{ 'is-selected': dreamState.place?.letter === place.letter }"
          type="button"
          :aria-pressed="dreamState.place?.letter === place.letter"
          @click="selectPlace(place)"
        >
          <span class="answer-letter">{{ place.letter }}</span>
          <span class="answer-text">{{ place.title }}</span>
          <span class="answer-check" aria-hidden="true">{{ dreamState.place?.letter === place.letter ? '✓' : '↗' }}</span>
        </button>
      </div>

    </div>
  </section>
</template>

<style scoped>
.question-page {
  min-height: 100vh;
  max-width: 1000px;
  padding-top: 5rem;
  padding-bottom: 4rem;
}

.question-content {
  max-width: 670px;
  margin: 3rem auto 0;
}

.question-title {
  margin: 0;
  font-size: clamp(2.7rem, 6vw, 4rem);
  line-height: 1.12;
}

.answer-list {
  display: grid;
  gap: 1rem;
  margin-top: 2rem;
}

.choice-button {
  border: 1px solid rgb(201 184 213 / 58%);
  color: #51465f;
  background: rgb(255 255 255 / 64%);
  box-shadow: 0 8px 24px rgb(126 103 145 / 6%);
  text-align: left;
  transition: border-color 180ms ease, background 180ms ease, transform 180ms ease, box-shadow 180ms ease;
}

.choice-button:hover {
  transform: translateY(-2px);
  border-color: rgb(169 137 193 / 72%);
  background: rgb(255 255 255 / 88%);
  box-shadow: 0 12px 28px rgb(126 103 145 / 11%);
}

.answer-button {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 68px;
  padding: 0.8rem 1.15rem;
  border-radius: 14px;
}

.answer-button.is-selected {
  border-color: #c4a6d8;
  background: linear-gradient(90deg, rgb(234 220 242 / 88%), rgb(255 255 255 / 76%));
  box-shadow: 0 0 0 1px rgb(201 155 234 / 18%), 0 10px 26px rgb(126 103 145 / 9%);
}

.answer-letter {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  margin-right: 1rem;
  border: 1px solid rgb(183 157 201 / 55%);
  border-radius: 10px;
  color: #967bac;
  font-size: 0.84rem;
  font-weight: 700;
}

.is-selected .answer-letter {
  color: #5d4c6b;
  background: #e5d6ef;
}

.answer-text {
  flex: 1;
  color: #5d5369;
  font-size: 0.91rem;
}

.answer-check {
  margin-left: 0.5rem;
  color: #9c87ad;
  font-size: 1rem;
}

.is-selected .answer-check {
  color: #8d6ca8;
}

@media (max-width: 575.98px) {
  .question-content {
    margin-top: 2rem;
  }

  .answer-button {
    min-height: 64px;
    padding: 0.75rem 0.85rem;
  }

  .answer-text {
    font-size: 0.82rem;
  }

}
</style>
