<script setup>
import { provide, ref, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import DreamTransitionOverlay from './components/DreamTransitionOverlay.vue'
import NightmareTransitionOverlay from './components/NightmareTransitionOverlay.vue'
import dreamPortalImg from './assets/dream-portal.jpg'
import nightmarePortalImg from './assets/nightmare-portal.jpg'
import { dreamState } from './state/dream'
import { accessibilityState, speakText } from './state/accessibility'

const router = useRouter()
const route = useRoute()
const rutasDisponibles = ['rutaA', 'rutaB', 'rutaC']
const pantalla = ref('rutaA')
const pasosCompletados = ref(0)
const maxPasos = 6
const preguntaActual = ref(1)
let rutasSinPregunta = 0

function avanzarRuta(rutaActual, siguientePregunta) {
  pasosCompletados.value += 1
  if (siguientePregunta) preguntaActual.value = siguientePregunta
  rutasSinPregunta = rutaActual === 'rutaA' ? 0 : rutasSinPregunta + 1

  if (pasosCompletados.value >= maxPasos) {
    const outcome = dreamState.dreamChoices > dreamState.nightmareChoices
      ? 'dream'
      : dreamState.nightmareChoices > dreamState.dreamChoices
        ? 'nightmare'
        : dreamState.theme
    const stateChanged = outcome !== dreamState.theme
    dreamState.theme = outcome
    dreamState.themeDecided = true
    dreamState.finalOutcome = outcome
    if (stateChanged) {
      dreamState.transition = outcome
    } else {
      navigateToOutcome(outcome)
    }
    return
  }

  const siguientes = rutasDisponibles.filter((ruta) => ruta !== rutaActual)
  pantalla.value = rutasSinPregunta >= 2
    ? 'rutaA'
    : siguientes[Math.floor(Math.random() * siguientes.length)]

  const query = { route: pantalla.value }
  if (pantalla.value === 'rutaA') query.question = String(preguntaActual.value)

  router.replace({
    path: pantalla.value === 'rutaC' ? '/choose' : '/play',
    query,
  })
}

provide('advance-random-route', avanzarRuta)

const describedControlStates = new WeakMap()

function describeControl(event) {
  if (!accessibilityState.audioDescription || !(event.target instanceof Element)) return

  const control = event.target.closest('button, a, [role="switch"], [data-audio-description]')
  if (!control) return
  if (event.type === 'pointerover' && control.contains(event.relatedTarget)) return

  const state = describedControlStates.get(control) ?? {
    pointer: false,
    focus: false,
    announced: false,
  }

  if (event.type === 'pointerover') state.pointer = true
  if (event.type === 'focusin') state.focus = true

  if (!state.announced) {
    state.announced = true
    const description = (
      control.getAttribute('data-audio-description')
      || control.getAttribute('aria-label')
      || control.innerText
      || control.textContent
      || ''
    ).replace(/\s+/g, ' ').trim()

    if (description) speakText(description)
  }

  describedControlStates.set(control, state)
}

function stopDescribingControl(event) {
  if (!(event.target instanceof Element)) return

  const control = event.target.closest('button, a, [role="switch"], [data-audio-description]')
  if (!control) return
  if (control.contains(event.relatedTarget)) return

  const state = describedControlStates.get(control)
  if (!state) return

  if (event.type === 'pointerout') state.pointer = false
  if (event.type === 'focusout') state.focus = false

  if (!state.pointer && !state.focus) describedControlStates.delete(control)
}

watch(
  () => route.path,
  (path) => {
    if (path === '/') {
      pantalla.value = 'rutaA'
      pasosCompletados.value = 0
      preguntaActual.value = 1
      rutasSinPregunta = 0
      dreamState.dreamChoices = 0
      dreamState.nightmareChoices = 0
      dreamState.transition = null
      dreamState.theme = 'dream'
      dreamState.themeDecided = false
      dreamState.finalOutcome = null
    }
  },
)

function finishTransition(variant) {
  if (dreamState.transition !== variant) return

  const outcome = dreamState.finalOutcome
  dreamState.transition = null
  dreamState.finalOutcome = null

  navigateToOutcome(outcome)
}

function navigateToOutcome(outcome) {
  if (outcome === 'nightmare') router.replace('/play?step=nightmare')
  if (outcome === 'dream') router.replace('/dream')
}
</script>

<template>
  <div class="dream-app" :class="{ 'dream-app--nightmare': dreamState.theme === 'nightmare' }">
    <a class="skip-link" href="#main-content">Saltar al contenido</a>
    <DreamTransitionOverlay
      :active="dreamState.transition === 'dream'"
      :image-src="dreamPortalImg"
      @done="finishTransition('dream')"
    />
    <NightmareTransitionOverlay
      :active="dreamState.transition === 'nightmare'"
      :image-src="nightmarePortalImg"
      @done="finishTransition('nightmare')"
    />
    <main
      id="main-content"
      @pointerover="describeControl"
      @focusin="describeControl"
      @pointerout="stopDescribingControl"
      @focusout="stopDescribingControl"
    >
      <RouterView v-slot="{ Component }">
        <Transition name="dream-transition" mode="out-in">
          <component :is="Component" :key="route.fullPath" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');

:root {
  font-family: 'DM Sans', sans-serif;
  color: #51465f;
  background: #f8f4fb;
  --dream-ink: #51465f;
  --dream-muted: #797184;
  --dream-lilac: #a58ac5;
  --dream-lilac-soft: #e9def3;
  --dream-pink: #f0dce8;
  --dream-card: rgb(255 255 255 / 68%);
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
  color: var(--dream-ink);
  background: #f8f4fb;
}

button,
a {
  -webkit-tap-highlight-color: transparent;
}

.dream-app {
  min-height: 100vh;
  overflow: hidden;
  color: var(--dream-ink);
  background:
    radial-gradient(ellipse at 10% 12%, rgb(238 217 232 / 70%), transparent 36%),
    radial-gradient(ellipse at 88% 78%, rgb(216 223 246 / 66%), transparent 38%),
    radial-gradient(ellipse at 55% 40%, rgb(255 255 255 / 88%), transparent 52%),
    #f8f4fb;
  transition: color 900ms ease, background 900ms ease;
}

.dream-app.dream-app--nightmare {
  color: #484451;
  background:
    radial-gradient(ellipse at 14% 18%, rgb(135 99 150 / 42%), transparent 38%),
    radial-gradient(ellipse at 82% 72%, rgb(83 145 105 / 44%), transparent 40%),
    radial-gradient(ellipse at 52% 42%, rgb(191 176 202 / 72%), transparent 58%),
    #dcd6e2;
}

.dream-app.dream-app--nightmare .eyebrow {
  color: #644873;
}

.dream-app.dream-app--nightmare .flow-card {
  border-color: rgb(132 111 145 / 46%);
  color: #484451;
  background:
    radial-gradient(ellipse at 50% 0%, rgb(193 173 206 / 78%), transparent 58%),
    rgb(236 231 239 / 92%);
  box-shadow: 0 24px 70px rgb(71 58 79 / 18%);
  transition: color 900ms ease, background 900ms ease, border-color 900ms ease, box-shadow 900ms ease;
}

.dream-app.dream-app--nightmare .flow-title,
.dream-app.dream-app--nightmare .choose-title,
.dream-app.dream-app--nightmare .welcome-title {
  color: #494452;
  transition: color 900ms ease;
}

.dream-app.dream-app--nightmare .flow-description,
.dream-app.dream-app--nightmare .welcome-description,
.dream-app.dream-app--nightmare .welcome-note {
  color: #706a78;
  transition: color 900ms ease;
}

.dream-app.dream-app--nightmare .answer-option {
  border-color: rgb(144 129 153 / 42%);
  color: #514c5a;
  background: rgb(247 244 248 / 82%);
  box-shadow: 0 8px 24px rgb(69 59 75 / 8%);
  transition: color 700ms ease, background 700ms ease, border-color 700ms ease, box-shadow 700ms ease, opacity 350ms ease, transform 350ms ease, filter 350ms ease;
}

.dream-app.dream-app--nightmare .answer-option:hover {
  border-color: #92769a;
  background: rgb(239 235 242 / 96%);
  box-shadow: 0 12px 28px rgb(69 59 75 / 13%);
}

.dream-app.dream-app--nightmare .answer-symbol {
  border-color: rgb(145 126 154 / 48%);
  color: #755f80;
  background: #e8e1eb;
  transition: color 700ms ease, background 700ms ease, border-color 700ms ease;
}

.dream-app.dream-app--nightmare .answer-caption {
  color: #514c5a;
}

.dream-app.dream-app--nightmare .dream-button {
  border-color: #8d749a;
  color: #48404e;
  background: linear-gradient(120deg, #c8b5d4, #afd0b8);
  box-shadow: 0 8px 22px rgb(74 61 80 / 12%);
}

.dream-app.dream-app--nightmare .dream-button:hover {
  color: #37313f;
  background: linear-gradient(120deg, #d4c3df, #bddbc5);
}

.dream-app.dream-app--nightmare .welcome-page .dream-art {
  background: radial-gradient(circle, rgb(135 99 150 / 42%), rgb(83 145 105 / 40%) 56%, transparent 70%);
  transition: background 900ms ease;
}

.dream-app.dream-app--nightmare .welcome-page .planet {
  background:
    radial-gradient(circle at 32% 26%, rgb(229 221 235 / 72%) 0 1%, transparent 2%),
    radial-gradient(circle at 70% 66%, rgb(125 96 139 / 30%) 0 9%, transparent 10%),
    radial-gradient(circle at 35% 70%, rgb(124 83 112 / 34%) 0 7%, transparent 8%),
    radial-gradient(circle at 36% 32%, #ded3e4, #ae97bd 36%, #91bc9e 100%);
  box-shadow: 0 0 45px rgb(113 79 126 / 22%), inset -17px -15px 32px rgb(59 73 66 / 12%);
  transition: background 900ms ease, box-shadow 900ms ease;
}

.dream-app.dream-app--nightmare .welcome-page .orbit {
  border-color: rgb(132 109 146 / 36%);
  transition: border-color 900ms ease;
}

.dream-app.dream-app--nightmare .welcome-page .moon {
  background: #8e6e9a;
  box-shadow: 0 0 17px rgb(116 82 125 / 35%);
  transition: background 900ms ease, box-shadow 900ms ease;
}

.dream-app.dream-app--nightmare .welcome-page .art-star,
.dream-app.dream-app--nightmare .welcome-page .art-caption,
.dream-app.dream-app--nightmare .welcome-page .dream-word,
.dream-app.dream-app--nightmare .welcome-page .note-sparkle {
  color: #644873;
  transition: color 900ms ease;
}

.dream-app.dream-app--nightmare .choose-page .path-card,
.dream-app.dream-app--nightmare .choose-page .visual-choice {
  border-color: rgb(144 129 153 / 42%);
  color: #514c5a;
  background: rgb(247 244 248 / 78%);
  box-shadow: 0 12px 30px rgb(69 59 75 / 10%);
  transition: color 700ms ease, background 700ms ease, border-color 700ms ease, box-shadow 700ms ease;
}

.dream-app.dream-app--nightmare .choose-page .path-icon {
  color: #644873;
  transition: color 700ms ease;
}

.dream-transition-enter-active,
.dream-transition-leave-active {
  transition: opacity 240ms ease, transform 240ms ease;
}

.dream-transition-enter-from {
  transform: translateY(10px);
  opacity: 0;
}

.dream-transition-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}

@keyframes dream-portal-open {
  0% {
    transform: var(--dream-open-start-transform);
    filter: var(--dream-open-start-filter);
    opacity: var(--dream-open-start-opacity);
  }
  100% {
    transform: var(--dream-open-end-transform);
    filter: var(--dream-open-end-filter);
    opacity: var(--dream-open-end-opacity);
  }
}

.eyebrow {
  color: #9478b4;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.display-dream {
  font-family: 'Playfair Display', Georgia, serif;
  font-weight: 500;
  letter-spacing: -0.045em;
}

.soft-text {
  color: var(--dream-muted);
}

.dream-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  min-height: 50px;
  padding: 0.82rem 1.35rem;
  border: 1px solid #d7c3e9;
  border-radius: 999px;
  color: #51445f;
  background: linear-gradient(120deg, #e6d9f1, #f3dfe9);
  font-size: 0.88rem;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 8px 22px rgb(143 115 165 / 12%);
  transition: transform 180ms ease, background 180ms ease, box-shadow 180ms ease;
}

.dream-button:hover {
  transform: translateY(-2px);
  color: #51445f;
  background: linear-gradient(120deg, #ede3f5, #f7e7ef);
  box-shadow: 0 10px 28px rgb(143 115 165 / 19%);
}

.dream-button:focus-visible,
.choice-button:focus-visible,
.word-button:focus-visible {
  outline: 2px solid #ab8bc8;
  outline-offset: 4px;
}

.secondary-dream-button {
  color: #756484;
  background: transparent;
}

.secondary-dream-button:hover {
  color: #51445f;
  background: rgb(255 255 255 / 60%);
}

html.accessibility-keyboard-navigation .skip-link {
  position: fixed;
  z-index: 1000;
  top: 1rem;
  left: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  color: #fff;
  background: #51465f;
  font-weight: 700;
  text-decoration: none;
  transform: translateY(-180%);
  transition: transform 180ms ease;
}

html.accessibility-keyboard-navigation .skip-link:focus {
  transform: translateY(0);
}

html.accessibility-keyboard-navigation :focus-visible {
  outline: 3px solid #4b7bec;
  outline-offset: 5px;
}

.skip-link {
  position: fixed;
  z-index: -1000;
  opacity: 0;
}

html.accessibility-large-text {
  font-size: 20px;
}


html.accessibility-reduced-motion *,
html.accessibility-reduced-motion *::before,
html.accessibility-reduced-motion *::after {
  scroll-behavior: auto !important;
  transition-duration: 0.01ms !important;
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
