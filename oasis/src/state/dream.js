import { reactive } from 'vue'

export const dreamState = reactive({
  place: null,
  mood: null,
  details: [],
  activeDetailGroup: 0,
  allowRestart: false,
  dreamChoices: 0,
  nightmareChoices: 0,
  transition: null,
  theme: 'dream',
  themeDecided: false,
  finalOutcome: null,
})

export const moods = [
  {
    id: 'calma',
    title: 'Con calma',
    shape: '◯',
    line: 'Todo sucede despacio, como si el tiempo también estuviera soñando',
  },
  {
    id: 'misterio',
    title: 'Con misterio',
    shape: '✧',
    line: 'Cada rincón guarda un secreto que parece llamarte',
  },
  {
    id: 'aventura',
    title: 'Con aventura',
    shape: '△',
    line: 'Cada paso te acerca a algo nuevo e inesperado',
  },
]

export function resetDream() {
  dreamState.place = null
  dreamState.mood = null
  dreamState.details = []
  dreamState.activeDetailGroup = 0
  dreamState.allowRestart = false
  dreamState.dreamChoices = 0
  dreamState.nightmareChoices = 0
  dreamState.transition = null
  dreamState.theme = 'dream'
  dreamState.themeDecided = false
  dreamState.finalOutcome = null
}

export function addDreamScore(points) {
  if (points > 0) dreamState.dreamChoices += 1
  if (points < 0) dreamState.nightmareChoices += 1

  const dreamLeads = dreamState.dreamChoices > dreamState.nightmareChoices
  const nightmareLeads = dreamState.nightmareChoices > dreamState.dreamChoices
  const leadingTheme = dreamLeads ? 'dream' : nightmareLeads ? 'nightmare' : null

  if (!dreamState.themeDecided) {
    if (dreamState.dreamChoices < 2 && dreamState.nightmareChoices < 2) return null
    if (!leadingTheme) return null
    dreamState.themeDecided = true
  } else if (leadingTheme === dreamState.theme || !leadingTheme) {
    return null
  }

  dreamState.theme = leadingTheme
  return leadingTheme
}
