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

export const places = [
  {
    letter: 'A',
    title: 'Respuesta 1',
    setting: 'en un bosque que brilla bajo la luna',
    titleForDream: 'El bosque de luz',
  },
  {
    letter: 'B',
    title: 'Respuesta 2',
    setting: 'en una isla suspendida entre nubes',
    titleForDream: 'La isla entre las nubes',
  },
  {
    letter: 'C',
    title: 'Respuesta 3',
    setting: 'en una ciudad dormida junto al mar',
    titleForDream: 'La ciudad que soñaba con el mar',
  },
]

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

export const detailGroups = [
  {
    title: '¿Quién aparece?',
    options: [
      { id: 'zorro', label: 'Un zorro luminoso', icon: '🦊', phrase: 'un zorro luminoso que conoce el camino' },
      { id: 'gata', label: 'Una gata soñadora', icon: '🐈', phrase: 'una gata soñadora que camina a tu lado' },
      { id: 'luciernagas', label: 'Luciérnagas', icon: '✨', phrase: 'un pequeño grupo de luciérnagas' },
      { id: 'nadie', label: 'Un camino a solas', icon: '◌', phrase: 'un sendero tranquilo para recorrer a solas' },
    ],
  },
  {
    title: '¿Qué encuentras?',
    options: [
      { id: 'llave', label: 'Una llave dorada', icon: '🗝️', phrase: 'una llave dorada que todavía no sabes qué abre' },
      { id: 'mapa', label: 'Un mapa secreto', icon: '🗺️', phrase: 'un mapa secreto dibujado en las estrellas' },
      { id: 'botella', label: 'Un mensaje en una botella', icon: '♧', phrase: 'un mensaje en una botella con tu nombre' },
      { id: 'flor', label: 'Una flor que canta', icon: '❀', phrase: 'una flor diminuta que canta al tocarla' },
    ],
  },
  {
    title: '¿Qué se escucha?',
    options: [
      { id: 'olas', label: 'El sonido de las olas', icon: '≋', phrase: 'el suave sonido de las olas' },
      { id: 'piano', label: 'Un piano lejano', icon: '♫', phrase: 'una melodía de piano que llega desde lejos' },
      { id: 'viento', label: 'El viento entre los árboles', icon: '〰', phrase: 'el viento susurrando entre los árboles' },
      { id: 'lluvia', label: 'La lluvia tranquila', icon: '⋮', phrase: 'una lluvia fina que brilla al caer' },
    ],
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
