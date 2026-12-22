import { reactive, watch } from 'vue'

const savedSettings = JSON.parse(localStorage.getItem('oasis-accessibility') || '{}')

export const accessibilityState = reactive({
  largeText: savedSettings.largeText === true,
  reduceMotion: savedSettings.reduceMotion === true,
  audioDescription: savedSettings.audioDescription === true,
  keyboardNavigation: savedSettings.keyboardNavigation === true,
})

function applyAccessibilitySettings() {
  document.documentElement.classList.toggle('accessibility-large-text', accessibilityState.largeText)
  document.documentElement.classList.toggle('accessibility-reduced-motion', accessibilityState.reduceMotion)
  document.documentElement.classList.toggle('accessibility-keyboard-navigation', accessibilityState.keyboardNavigation)
  localStorage.setItem('oasis-accessibility', JSON.stringify(accessibilityState))
}

watch(accessibilityState, applyAccessibilitySettings, { immediate: true })
