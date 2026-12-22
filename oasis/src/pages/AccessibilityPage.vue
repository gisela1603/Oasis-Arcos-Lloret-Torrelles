<script setup>
import { RouterLink } from 'vue-router'
import {
  accessibilityState,
  readCurrentScreen,
  speakText,
  speechSupported,
  stopSpeech,
} from '../state/accessibility'

function toggleSetting(settingName) {
  accessibilityState[settingName] = !accessibilityState[settingName]

  if (settingName === 'audioDescription') {
    if (accessibilityState.audioDescription) {
      speakText('Lectura en voz alta activada.', { force: true })
    } else {
      stopSpeech()
    }
  }
}

function handleReadScreen() {
  readCurrentScreen()
}
</script>

<template>
  <section class="accessibility-page container" aria-labelledby="accessibility-title">
    <RouterLink class="back-link" to="/">← Volver al inicio</RouterLink>

    <h1 id="accessibility-title" class="accessibility-title">Opciones de accesibilidad</h1>
    <p class="accessibility-description">
      Ajusta la presentación para hacer la experiencia más cómoda.
    </p>

    <div class="accessibility-options">
      <div class="option-row">
        <div>
          <h2>Texto más grande</h2>
          <p>Aumenta el tamaño del texto.</p>
        </div>
        <button
          class="toggle"
          type="button"
          role="switch"
          :aria-checked="accessibilityState.largeText"
          @click="toggleSetting('largeText')"
        >
          <span class="toggle-track"><span class="toggle-thumb"></span></span>
          <span class="visually-hidden">Texto más grande</span>
        </button>
      </div>

      <div class="option-row">
        <div>
          <h2>Reducir movimiento</h2>
          <p>Disminuye las animaciones y las transiciones.</p>
        </div>
        <button
          class="toggle"
          type="button"
          role="switch"
          :aria-checked="accessibilityState.reduceMotion"
          @click="toggleSetting('reduceMotion')"
        >
          <span class="toggle-track"><span class="toggle-thumb"></span></span>
          <span class="visually-hidden">Reducir movimiento</span>
        </button>
      </div>

      <div class="option-row">
        <div>
          <h2>Audiodescripción / Voz</h2>
          <p>Describe en voz alta los controles y las escenas al pasar el puntero o usar el teclado.</p>
        </div>
        <button
          class="toggle"
          type="button"
          role="switch"
          :disabled="!speechSupported"
          :aria-checked="accessibilityState.audioDescription"
          @click="toggleSetting('audioDescription')"
        >
          <span class="toggle-track"><span class="toggle-thumb"></span></span>
          <span class="visually-hidden">Audiodescripción y voz</span>
        </button>
      </div>

      <div class="option-row">
        <div>
          <h2>Navegación por teclado</h2>
          <p>Refuerza el enfoque visible al moverte con Tab o teclas.</p>
        </div>
        <button
          class="toggle"
          type="button"
          role="switch"
          :aria-checked="accessibilityState.keyboardNavigation"
          @click="toggleSetting('keyboardNavigation')"
        >
          <span class="toggle-track"><span class="toggle-thumb"></span></span>
          <span class="visually-hidden">Navegación por teclado</span>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.accessibility-page { max-width: 760px; min-height: min(690px, calc(100vh - 150px)); padding-top: 5rem; padding-bottom: 3rem; }
.back-link { display: inline-block; margin-bottom: 2.5rem; color: var(--dream-muted); text-decoration: none; }
.back-link:hover, .back-link:focus-visible { color: var(--dream-ink); text-decoration: underline; }
.accessibility-title { margin: 0; font-family: 'Playfair Display', Georgia, serif; font-size: clamp(2.5rem, 7vw, 4.5rem); line-height: 1.05; }
.accessibility-description { margin: 1rem 0 2.5rem; color: var(--dream-muted); line-height: 1.7; }
.accessibility-options { border-top: 1px solid rgb(81 70 95 / 12%); }
.option-row { display: flex; align-items: center; justify-content: space-between; gap: 2rem; min-height: 112px; border-bottom: 1px solid rgb(81 70 95 / 12%); }
.option-row h2 { margin: 0 0 0.35rem; font-size: 1.1rem; }
.option-row p { margin: 0; color: var(--dream-muted); font-size: 0.9rem; }
.toggle { flex: 0 0 auto; padding: 0; border: 0; background: transparent; cursor: pointer; }
.toggle:disabled { opacity: 0.45; cursor: not-allowed; }
.toggle-track { display: block; width: 52px; height: 30px; padding: 3px; border: 1px solid rgb(81 70 95 / 22%); border-radius: 15px; background: #ddd4e5; transition: background 180ms ease; }
.toggle-thumb { display: block; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 2px 7px rgb(81 70 95 / 22%); transition: transform 180ms ease; }
.toggle[aria-checked='true'] .toggle-track { background: #78638f; }
.toggle[aria-checked='true'] .toggle-thumb { transform: translateX(22px); }
.toggle:focus-visible { outline: 3px solid #4b7bec; outline-offset: 4px; border-radius: 15px; }
.voice-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }
.voice-btn { padding: 0.7rem 1.15rem; border-radius: 999px; border: 1px solid rgb(81 70 95 / 28%); background: #5b21b6; color: #fff; font-weight: 600; cursor: pointer; }
.voice-btn--secondary { background: #fff; color: #1f1829; }
.voice-btn:focus-visible { outline: 3px solid #4b7bec; outline-offset: 3px; }
.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
@media (max-width: 575.98px) { .accessibility-page { padding-top: 3.5rem; } .option-row { gap: 1rem; } }
</style>