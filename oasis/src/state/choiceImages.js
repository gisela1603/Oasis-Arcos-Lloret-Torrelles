import softForm from '../assets/choice-soft-form.png'
import flowForm from '../assets/choice-flow-form.png'
import orbForm from '../assets/choice-orb-form.png'
import twist from '../assets/choice-twist.png'
import softBlob from '../assets/choice-soft-blob.png'
import wave from '../assets/choice-wave.png'
import shadedBlob from '../assets/choice-shaded-blob.png'
import cluster from '../assets/choice-cluster.png'

const imagePool = [softForm, flowForm, orbForm, twist, softBlob, wave, shadedBlob, cluster]
const assignments = {
  initial: [],
  routeC: [],
}

export function getChoiceImages(screen) {
  const otherScreen = screen === 'initial' ? 'routeC' : 'initial'
  const available = imagePool.filter((image) => !assignments[otherScreen].includes(image))
  const shuffled = [...available]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    const currentImage = shuffled[index]
    shuffled[index] = shuffled[randomIndex]
    shuffled[randomIndex] = currentImage
  }

  assignments[screen] = shuffled.slice(0, 3)
  return assignments[screen]
}
