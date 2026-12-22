<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import DreamAmbientBackground from '../components/DreamAmbientBackground.vue'
import NightmareAmbientBackground from '../components/NightmareAmbientBackground.vue'
import interactionDreamOrb from '../assets/interaction-dream-orb.png'
import nightmareTransitionImg from '../assets/nightmare-transition.jpg'
import oasisData from '../data/oasisData.json'
import MoonPhaseCard from '../components/MoonPhaseCard.vue'
import { addDreamScore, dreamState } from '../state/dream'
import { accessibilityState, speakText } from '../state/accessibility'

const route = useRoute()
const router = useRouter()
const advanceRoute = inject('advance-random-route')
const step = ref(typeof route.query.step === 'string' ? route.query.step : 'question-1')
const changes = ref(0)
const changeNotice = ref(false)
const routeBClicks = ref(0)
const collapsingOption = ref(null)
const interactionNextStep = ref(
  typeof route.query.afterInteraction === 'string' ? route.query.afterInteraction : 'question-2',
)
let changeTimer
let collapseTimer
let nightmareRevealTimer
let dreamRevealTimer
let questionAnnouncementTimer
const nightmareMessageVisible = ref(false)
const dreamMessageVisible = ref(false)

const routeSteps = [
  [
    { next: 'interactive', afterInteraction: 'question-2' },
    { next: 'question-2' },
    { next: 'change', afterInteraction: 'question-2' },
  ],
  [
    { next: 'interactive', afterInteraction: 'question-3' },
    { next: 'question-3' },
    { next: 'change', afterInteraction: 'question-3' },
  ],
  [
    { next: 'interactive', afterInteraction: 'beautiful' },
    { next: 'beautiful' },
    { next: 'ending-choice' },
  ],
]

const questions = Object.fromEntries(oasisData.preguntas.map((question, index) => {
  const nextQuestion = `question-${((index + 1) % oasisData.preguntas.length) + 1}`

  return [
    `question-${index + 1}`,
    {
      number: index + 1,
      prompt: question.texto,
      options: question.opciones.map((option, optionIndex) => ({
        letter: option.id,
        text: option.label,
        tendencia: option.tendencia,
        peso: option.peso,
        ...(routeSteps[index]?.[optionIndex] ?? {
          next: optionIndex === 2 ? 'change' : nextQuestion,
          afterInteraction: nextQuestion,
        }),
      })),
    },
  ]
}))

const isJourneyRouteA = computed(() => !route.query.route || route.query.route === 'rutaA')
const isJourneyRouteB = computed(() => route.query.route === 'rutaB')
const journeyQuestion = computed(() => {
  const index = Number(route.query.question) || 1
  return questions[`question-${((index - 1) % Object.keys(questions).length) + 1}`]
})

onMounted(() => {
  if (step.value === 'change') {
    changeTimer = window.setTimeout(changeDream, 1400)
  }
})

watch(step, (newStep) => {
  window.clearTimeout(nightmareRevealTimer)
  window.clearTimeout(dreamRevealTimer)
  nightmareMessageVisible.value = false
  dreamMessageVisible.value = false

  if (newStep === 'nightmare') {
    nightmareRevealTimer = window.setTimeout(() => {
      nightmareMessageVisible.value = true
    }, 1800)
  }

  if (newStep === 'beautiful') {
    dreamRevealTimer = window.setTimeout(() => {
      dreamMessageVisible.value = true
    }, 1800)
  }
}, { immediate: true })

onBeforeUnmount(() => {
  window.clearTimeout(changeTimer)
  window.clearTimeout(collapseTimer)
  window.clearTimeout(nightmareRevealTimer)
  window.clearTimeout(questionAnnouncementTimer)
})

const currentQuestion = computed(() => questions[step.value])
const isInteractive = computed(() => step.value === 'interactive')
const isChange = computed(() => step.value === 'change')
const isNightmare = computed(() => step.value === 'nightmare')
const questionPrompt = computed(() => {
  if (isInteractive.value || isChange.value || isNightmare.value || step.value === 'beautiful' || isJourneyRouteB.value) {
    return ''
  }

  return isJourneyRouteA.value
    ? journeyQuestion.value?.prompt ?? ''
    : currentQuestion.value?.prompt ?? ''
})

watch(
  () => [questionPrompt.value, accessibilityState.audioDescription],
  ([prompt, audioDescription]) => {
    window.clearTimeout(questionAnnouncementTimer)
    if (!audioDescription || !prompt) return

    questionAnnouncementTimer = window.setTimeout(() => speakText(prompt), 500)
  },
  { immediate: true },
)

const result = computed(() => {
  if (step.value === 'beautiful') {
    return {
      title: 'Un sueño bonito',
      description: 'La noche se llena de luz y encuentras un jardín secreto donde todo parece posible.',
      icon: '✧',
    }
  }

  if (step.value === 'nightmare') {
    return {
      title: 'Una pequeña pesadilla',
      description: 'Las sombras susurran tu nombre, pero una estrella aparece para guiarte de vuelta.',
      icon: '☾',
    }
  }

  return null
})

const orbStyle = computed(() => ({
  '--orb-hue': `${270 + (changes.value % 6) * 22}deg`,
  '--orb-turn': `${changes.value * 42}deg`,
  '--orb-brightness': Math.max(0.78, 1.12 - changes.value * 0.07),
}))

function answer(option) {
  if (collapsingOption.value) return

  if (isJourneyRouteA.value && advanceRoute) {
    let transition = null
    if (option.tendencia === 'sueno' || option.tendencia === 'pesadilla') {
      transition = addDreamScore(option.peso)
    }
    const nextQuestion = ((Number(route.query.question) || 1) % Object.keys(questions).length) + 1

    if (transition === 'nightmare') {
      collapsingOption.value = option.letter
      window.clearTimeout(collapseTimer)
      collapseTimer = window.setTimeout(() => {
        collapsingOption.value = null
        dreamState.transition = transition
        continueJourney(nextQuestion)
      }, 380)
      return
    }

    if (transition) dreamState.transition = transition
    continueJourney(nextQuestion)
    return
  }

  if (option.next === 'ending-choice') {
    router.replace({ path: '/choose', query: { stage: 'ending' } })
    return
  }

  interactionNextStep.value = option.afterInteraction ?? 'question-2'
  if (option.next === 'interactive' || option.next === 'change') {
    changes.value = 0
    changeNotice.value = false
  }
  step.value = option.next
  if (option.next === 'change') {
    changeTimer = window.setTimeout(changeDream, 1400)
  }
}

function continueJourney(nextQuestion) {
  advanceRoute('rutaA', nextQuestion)
}

function touchDream() {
  if (isJourneyRouteB.value && advanceRoute) {
    routeBClicks.value += 1
    changes.value = routeBClicks.value

    if (routeBClicks.value >= 5) advanceRoute('rutaB')
    return
  }

  if (step.value !== 'interactive') return

  changes.value += 1
  changeNotice.value = true
  window.setTimeout(() => {
    changeNotice.value = false
  }, 650)

  if (changes.value >= 5) {
    step.value = interactionNextStep.value
  }
}

function changeDream() {
  changes.value = 0
  step.value = 'interactive'
}

function startAgain() {
  router.replace('/')
}
</script>

<template>
  <section
    class="container flow-page"
    :class="{ 'flow-page--nightmare': isNightmare }"
    :aria-label="isNightmare ? 'Escena de pesadilla' : step === 'beautiful' ? 'Escena del sueño' : undefined"
    :tabindex="isNightmare || step === 'beautiful' ? 0 : undefined"
    :data-audio-description="isNightmare ? 'Paisaje oscuro y abstracto, con formas retorcidas azul verdosas y violetas, atravesadas por destellos rojos.' : step === 'beautiful' ? 'Paisaje abstracto de sueño, con ondas suaves rosa, crema y verde agua, y pequeños destellos luminosos.' : undefined"
  >
    <NightmareAmbientBackground
      v-if="isNightmare"
      :image-src="nightmareTransitionImg"
      :intensity="0.85"
      :entry-animation="true"
    />
    <div
      v-if="isNightmare"
      class="nightmare-final-message"
      :class="{ 'is-visible': nightmareMessageVisible }"
    >
      <h1 class="display-dream nightmare-final-title">Has caído en una pesadilla</h1>
      <MoonPhaseCard compact variant="nightmare" />
      <button type="button" class="dream-button final-home-button nightmare-final-home-button" @click="startAgain">
        Volver a soñar <span aria-hidden="true">↻</span>
      </button>
    </div>
    <DreamAmbientBackground v-if="result?.title === 'Un sueño bonito'" />
    <div
      v-if="step === 'beautiful' && result"
      class="dream-final-message"
      :class="{ 'is-visible': dreamMessageVisible }"
    >
      <h1 class="display-dream dream-final-title">Has llegado a tu sueño deseado</h1>
      <MoonPhaseCard compact variant="dream" />
      <button type="button" class="dream-button" @click="startAgain">
        Volver a soñar <span aria-hidden="true">↻</span>
      </button>
    </div>
    <div v-if="!isNightmare && step !== 'beautiful'" class="flow-card">
      <template v-if="isInteractive">
        <div class="eyebrow mb-3">Un pequeño gesto puede cambiarlo todo</div>
        <h1 class="display-dream flow-title">Toca el sueño cinco veces</h1>
        <p class="flow-description">Cada toque transforma un poquito su color o su forma.</p>
        <div class="dream-orb-wrap">
          <button
            type="button"
            class="dream-orb"
            :style="orbStyle"
            aria-label="Orbe luminoso violeta. Debes hacer clic cinco veces para transformar el sueño."
            @click="touchDream"
          >
            <span class="orb-shape" aria-hidden="true">{{ changes % 2 === 0 ? '✧' : '◌' }}</span>
          </button>
          <Transition name="notice">
            <span v-if="changeNotice" class="change-notice" aria-live="polite">¡Cambio!</span>
          </Transition>
        </div>
        <div class="progress-label">{{ Math.min(changes, 5) }} / 5 cambios</div>
        <div class="progress dream-progress" role="progressbar" :aria-valuenow="Math.min(changes, 5)" aria-valuemin="0" aria-valuemax="5" aria-label="Cambios del sueño">
          <div class="progress-bar" :style="{ width: `${Math.min(changes, 5) * 20}%` }"></div>
        </div>
      </template>

      <template v-else-if="isChange">
        <div class="eyebrow mb-3">El sueño se transforma</div>
        <div class="dream-orb-wrap change-stage">
          <div class="dream-orb change-orb" :style="orbStyle" aria-hidden="true">
            <span class="orb-shape">✧</span>
          </div>
        </div>
        <p class="flow-description">El paisaje se transforma lentamente.</p>
      </template>

      <template v-else-if="isJourneyRouteB">
        <div class="eyebrow mb-3">Ruta B · Interacción ({{ routeBClicks }}/5)</div>
        <h1 class="display-dream flow-title">Interactúa con el paisaje</h1>
        <p class="flow-description">Toca el sueño para transformarlo y continuar.</p>
        <div class="dream-orb-wrap">
          <button type="button" class="dream-orb dream-orb--illustration" :style="orbStyle" @click="touchDream" aria-label="Esfera violeta luminosa. Debes hacer clic cinco veces para transformar el paisaje y continuar.">
            <img :src="interactionDreamOrb" alt="" class="dream-orb__image" />
          </button>
        </div>
      </template>
      <template v-else-if="isJourneyRouteA">
        <div class="eyebrow mb-3">Ruta A · Pregunta {{ journeyQuestion.number }}</div>
        <h1
          class="display-dream flow-title question-prompt"
          :data-audio-description="questionPrompt"
          tabindex="0"
        >{{ journeyQuestion.prompt }}</h1>
        <div class="answer-actions">
          <button
            v-for="option in journeyQuestion.options"
            :key="`${currentQuestion.number}-${option.letter}`"
            type="button"
            class="answer-option"
            :class="{ 'is-collapsing': collapsingOption === option.letter }"
            @click="answer(option)"
          >
            <span class="answer-symbol">{{ option.letter }}.</span>
            <span class="answer-caption">{{ option.text }}</span>
          </button>
        </div>
      </template>
      <template v-else>
        <div class="eyebrow mb-3">Pregunta {{ currentQuestion.number }}</div>
        <h1
          class="display-dream flow-title question-prompt"
          :data-audio-description="questionPrompt"
          tabindex="0"
        >{{ currentQuestion.prompt }}</h1>
        <div class="answer-actions">
          <button
            v-for="option in currentQuestion.options"
            :key="`${currentQuestion.number}-${option.letter}`"
            type="button"
            class="answer-option"
            :class="{ 'is-collapsing': collapsingOption === option.letter }"
            @click="answer(option)"
          >
            <span class="answer-symbol">{{ option.letter }}.</span>
            <span class="answer-caption">{{ option.text }}</span>
          </button>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.flow-page {
  position: relative;
  z-index: 1;
  display: grid;
  min-height: 100vh;
  max-width: 1000px;
  place-items: center;
  padding-top: 3rem;
  padding-bottom: 3rem;
}

.flow-page--nightmare {
  width: 100%;
  max-width: none;
  padding: 0;
}

.dream-final-message {
  position: fixed;
  z-index: 3;
  bottom: 5.25rem;
  left: 50%;
  display: flex;
  width: min(90%, 620px);
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
  transform: translateX(-50%);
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
  will-change: opacity, filter, transform;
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
  text-shadow: 0 4px 22px rgb(255 255 255 / 30%);
}

.nightmare-final-message {
  position: fixed;
  z-index: 3;
  bottom: 5.25rem;
  left: 50%;
  display: flex;
  width: min(90%, 620px);
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
  transform: translateX(-50%);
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
  will-change: opacity, filter, transform;
}

.nightmare-final-message.is-visible {
  visibility: visible;
  opacity: 1;
  filter: blur(0);
  transform: translateX(-50%) scale(1);
  transition-delay: 0ms;
}

.nightmare-result-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0.68rem 1.1rem;
  border: 1px solid rgb(221 199 238 / 40%);
  border-radius: 999px;
  color: #f8f3fb;
  background: rgb(125 94 145 / 48%);
  font-size: 0.78rem;
  text-decoration: none;
}

.nightmare-final-title {
  margin: 0;
  color: #c7a4df;
  font-size: clamp(2.1rem, 5vw, 4rem);
  line-height: 1.05;
  text-shadow: 0 4px 22px rgb(26 18 35 / 35%);
}

.nightmare-moon-card {
  position: static;
  transform: none;
}

.result-moon-card {
  margin: 1.25rem auto 0;
}

.final-home-button {
  min-height: 44px;
  padding: 0.68rem 1.1rem;
  border-radius: 999px;
  font-size: 0.78rem;
  transition: background 180ms ease, color 180ms ease, transform 180ms ease, box-shadow 180ms ease;
}

.final-home-button:hover {
  transform: scale(1.035);
}

.nightmare-final-home-button {
  border-color: rgb(221 199 238 / 40%);
  color: #f8f3fb;
  background: rgb(125 94 145 / 48%);
}

.nightmare-final-home-button:hover {
  color: #fff;
  background: rgb(125 94 145 / 66%);
  transform: scale(1.035);
  box-shadow: 0 10px 28px rgb(18 11 25 / 24%);
}

.flow-card {
  position: relative;
  z-index: 1;
  width: min(100%, 720px);
  padding: clamp(2rem, 7vw, 4.5rem);
  border: 1px solid rgb(201 184 213 / 56%);
  border-radius: 28px;
  background:
    radial-gradient(ellipse at 50% 0%, rgb(238 220 243 / 85%), transparent 55%),
    rgb(255 255 255 / 76%);
  box-shadow: 0 24px 70px rgb(121 97 143 / 12%);
  text-align: center;
}



.flow-title {
  margin: 0;
  color: #51465f;
  font-size: clamp(2.35rem, 6vw, 4.2rem);
  line-height: 1.12;
}

.question-prompt {
  font-size: clamp(1.8rem, 4.5vw, 3.2rem);
}

.flow-description {
  max-width: 490px;
  margin: 1.2rem auto 0;
  color: #797184;
  font-size: 1rem;
  line-height: 1.8;
}

.answer-actions {
  display: grid;
  gap: 0.8rem;
  max-width: 520px;
  margin: 2.2rem auto 0;
}

.answer-option {
  display: flex;
  min-height: 68px;
  align-items: center;
  gap: 1rem;
  padding: 0.8rem 1.1rem;
  border: 1px solid rgb(201 184 213 / 58%);
  border-radius: 14px;
  color: #51465f;
  background: rgb(255 255 255 / 70%);
  box-shadow: 0 8px 24px rgb(126 103 145 / 6%);
  text-align: left;
  transition: opacity 350ms ease, transform 350ms ease, filter 350ms ease, border-color 180ms ease, box-shadow 180ms ease;
}

.answer-option:hover {
  transform: translateY(-3px);
  border-color: #b69acb;
  box-shadow: 0 12px 28px rgb(126 103 145 / 13%);
}

.answer-option.is-collapsing {
  opacity: 0;
  transform: scale(1.03) translateY(-6px);
  filter: blur(4px);
  pointer-events: none;
}

.answer-symbol {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border: 1px solid rgb(183 157 201 / 55%);
  border-radius: 10px;
  background: #f5eef8;
  color: #9478b4;
  font-size: 0.9rem;
  font-weight: 700;
}

.answer-caption {
  color: #5d5369;
  font-size: 0.92rem;
}

.progress-label {
  color: #898192;
  font-size: 0.76rem;
}

.dream-orb-wrap {
  position: relative;
  display: grid;
  min-height: 230px;
  place-items: center;
  margin-top: 1rem;
}

.dream-orb {
  display: grid;
  width: 184px;
  height: 184px;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 90%);
  border-radius: 50%;
  color: #806b98;
  background:
    radial-gradient(circle at 34% 27%, rgb(255 255 255 / 95%), transparent 22%),
    linear-gradient(140deg, hsl(var(--orb-hue, 270deg) 55% 91%), #f3dfe9 58%, #d7e3f2);
  box-shadow: 0 0 55px rgb(175 125 218 / 27%), inset -14px -16px 30px rgb(143 121 163 / 13%);
  cursor: pointer;
  transition: filter 300ms ease, transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 300ms ease;
  transform: rotate(var(--orb-turn, 0deg));
}

.dream-orb:hover {
  filter: saturate(1.13);
  box-shadow: 0 0 65px rgb(175 125 218 / 38%), inset -14px -16px 30px rgb(143 121 163 / 13%);
}

.dream-orb--illustration {
  border: 0;
  background: transparent;
  box-shadow: none;
}

.dream-orb--illustration:hover {
  filter: brightness(1.06) drop-shadow(0 0 24px rgb(175 125 218 / 48%));
  box-shadow: none;
}

.dream-orb__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: brightness(var(--orb-brightness, 1));
  transition: filter 450ms ease;
}

.dream-orb:focus-visible,
.answer-option:focus-visible {
  outline: 2px solid #9478b4;
  outline-offset: 5px;
}

.orb-shape {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 3.8rem;
}

.change-stage .dream-orb {
  width: 210px;
  height: 210px;
}

.change-orb {
  animation: dream-shift 1.4s ease-in-out both;
}

.change-stage .orb-shape {
  animation: dream-shift-symbol 1.4s ease-in-out both;
}

@keyframes dream-shift {
  0% {
    opacity: 0.55;
    transform: rotate(var(--orb-turn, 0deg)) scale(0.65);
    filter: hue-rotate(0deg);
  }
  55% {
    opacity: 1;
    transform: rotate(calc(var(--orb-turn, 0deg) + 180deg)) scale(1.08);
    filter: hue-rotate(100deg);
  }
  100% {
    opacity: 0.8;
    transform: rotate(calc(var(--orb-turn, 0deg) + 360deg)) scale(0.92);
    filter: hue-rotate(200deg);
  }
}

@keyframes dream-shift-symbol {
  0%,
  100% {
    transform: rotate(0deg) scale(0.8);
  }
  50% {
    transform: rotate(90deg) scale(1.3);
  }
}

.change-notice {
  position: absolute;
  top: 50%;
  left: 50%;
  padding: 0.5rem 1rem;
  border: 1px solid rgb(255 255 255 / 80%);
  border-radius: 999px;
  color: #655474;
  background: rgb(255 255 255 / 90%);
  box-shadow: 0 8px 25px rgb(121 97 143 / 12%);
  font-size: 0.85rem;
  font-weight: 700;
  pointer-events: none;
  transform: translate(-50%, -50%);
}

.notice-enter-active,
.notice-leave-active {
  transition: opacity 180ms ease, transform 180ms ease;
}

.notice-enter-from,
.notice-leave-to {
  opacity: 0;
  transform: translate(-50%, -40%);
}

.progress-label {
  margin-bottom: 0.55rem;
}

.dream-progress {
  max-width: 220px;
  height: 6px;
  margin: 0 auto;
  border-radius: 99px;
  background: #e9e1ee;
}

.dream-progress .progress-bar {
  border-radius: inherit;
  background: linear-gradient(90deg, #c8addd, #efc9dc);
  transition: width 220ms ease;
}

.result-orb {
  display: grid;
  width: 76px;
  height: 76px;
  place-items: center;
  margin: 0 auto 2rem;
  border: 1px solid rgb(255 255 255 / 90%);
  border-radius: 50%;
  color: #9478b4;
  background: radial-gradient(circle at 35% 30%, #fff9fc, #e6d6f1 56%, #c1cde3);
  box-shadow: 0 0 50px rgb(175 125 218 / 28%);
  font-size: 2rem;
}

@media (max-width: 575.98px) {
  .answer-option {
    min-height: 64px;
    padding: 0.7rem 0.85rem;
  }

  .dream-orb {
    width: 160px;
    height: 160px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dream-orb,
  .change-orb,
  .change-stage .orb-shape,
  .answer-option,
  .dream-progress .progress-bar {
    transition-duration: 0.01ms;
    animation: none;
  }
}
</style>
