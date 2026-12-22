import { reactive, watch } from 'vue'

const STORAGE_KEY = 'oasis-accessibility'

function loadSettings() {
  if (typeof window === 'undefined') {
    return {
      largeText: false,
      reduceMotion: false,
      audioDescription: false,
      keyboardNavigation: false,
    }
  }
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}')
    return {
      largeText: saved.largeText === true,
      reduceMotion: saved.reduceMotion === true,
      audioDescription: saved.audioDescription === true,
      keyboardNavigation: saved.keyboardNavigation === true,
    }
  } catch {
    return {
      largeText: false,
      reduceMotion: false,
      audioDescription: false,
      keyboardNavigation: false,
    }
  }
}

export const accessibilityState = reactive(loadSettings())
export const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

export function stopSpeech() {
  if (!speechSupported) return
  window.speechSynthesis.cancel()
}

export function speakText(text, { force = false, lang = 'es-ES', rate = 1 } = {}) {
  if (!speechSupported || !text) return
  if (!accessibilityState.audioDescription && !force) return
  stopSpeech()

  const clean = String(text).replace(/\s+/g, ' ').trim()
  if (!clean) return

  const utterance = new SpeechSynthesisUtterance(clean)
  utterance.lang = lang
  utterance.rate = rate

  const voices = window.speechSynthesis.getVoices()
  const voice =
    voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase())) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('es')) ||
    null
  if (voice) utterance.voice = voice

  window.speechSynthesis.speak(utterance)
}

export function readCurrentScreen() {
  if (typeof document === 'undefined') return
  const target = document.querySelector('main, [role="main"], .accessibility-page')
  const text = target?.innerText?.trim()
  if (text) speakText(text, { force: true })
}

function applyAccessibilitySettings() {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  root.classList.toggle('accessibility-large-text', accessibilityState.largeText)
  root.classList.toggle('accessibility-reduced-motion', accessibilityState.reduceMotion)
  root.classList.toggle('accessibility-audio-description', accessibilityState.audioDescription)
  root.classList.toggle('accessibility-keyboard-navigation', accessibilityState.keyboardNavigation)

  if (!accessibilityState.audioDescription) {
    stopSpeech()
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(accessibilityState))
  } catch {}
}

watch(accessibilityState, applyAccessibilitySettings, { immediate: true })