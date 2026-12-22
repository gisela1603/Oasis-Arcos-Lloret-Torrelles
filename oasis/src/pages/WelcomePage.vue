<script setup>
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { dreamState, resetDream } from '../state/dream'

onMounted(() => {
  resetDream()
})
</script>

<template>
  <section class="welcome-page container">
    <div class="row align-items-center min-vh-hero">
      <div class="col-lg-7 welcome-copy">
        <h1 class="display-dream welcome-title">
          Welcome to<br />
          <span class="dream-word">the Dream</span>
        </h1>
        <p class="welcome-description">
          Sigue las señales, descubre qué esconde la noche y deja que tus decisiones dibujen el sueño.
        </p>
        <div class="d-flex flex-wrap align-items-center gap-4 mt-4">
          <RouterLink class="dream-button" to="/choose">Entrar en el sueño <span aria-hidden="true">↗</span></RouterLink>
          <RouterLink class="dream-button secondary-dream-button" to="/accessibility">Opciones de accesibilidad</RouterLink>
          <span class="welcome-note"><span class="note-sparkle">✦</span> Tu sueño será único</span>
        </div>
      </div>
      <div class="col-lg-5 welcome-art-column">
        <div class="dream-art" aria-hidden="true">
          <span class="orbit orbit-one"></span>
          <span class="orbit orbit-two"></span>
          <span class="planet"></span>
          <span class="moon moon-one"></span>
          <span class="moon moon-two"></span>
          <span class="art-star star-one">✦</span>
          <span class="art-star star-two">✧</span>
          <span class="art-star star-three">·</span>
          <span class="art-caption">entre el sueño<br />y la maravilla</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.welcome-page {
  position: relative;
  max-width: 1120px;
}

.min-vh-hero {
  min-height: min(690px, calc(100vh - 150px));
}

.welcome-copy {
  position: relative;
  z-index: 1;
  padding-top: 1rem;
}

.eyebrow-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 0.55rem;
  border-radius: 50%;
  background: #b49acb;
  box-shadow: 0 0 13px rgb(180 154 203 / 70%);
  vertical-align: 1px;
}

.welcome-title {
  margin: 0;
  font-size: clamp(3.75rem, 8vw, 6.7rem);
  line-height: 1.02;
}

.dream-word {
  color: #a486bd;
  font-style: italic;
}

.welcome-description {
  max-width: 440px;
  margin: 1.5rem 0 0;
  color: #797184;
  font-size: 1rem;
  line-height: 1.8;
}

.welcome-note {
  color: #898192;
  font-size: 0.8rem;
}

.note-sparkle {
  margin-right: 0.45rem;
  color: #b294c9;
}

.welcome-art-column {
  display: flex;
  justify-content: center;
}

.dream-art {
  position: relative;
  width: min(100%, 410px);
  aspect-ratio: 1;
  margin: 0 auto;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(215 193 232 / 45%), rgb(237 220 234 / 24%) 56%, transparent 70%);
}

.planet {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 49%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border: 1px solid rgb(255 255 255 / 85%);
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 26%, rgb(255 255 255 / 92%) 0 1%, transparent 2%),
    radial-gradient(circle at 70% 66%, rgb(164 139 185 / 20%) 0 9%, transparent 10%),
    radial-gradient(circle at 35% 70%, rgb(242 191 211 / 55%) 0 7%, transparent 8%),
    radial-gradient(circle at 36% 32%, #fff8f8, #e7d6ef 30%, #c7b6dd 63%, #b7c8df 100%);
  box-shadow: 0 0 45px rgb(198 155 210 / 24%), inset -17px -15px 32px rgb(131 113 158 / 13%);
}

.orbit {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 84%;
  height: 30%;
  border: 1px solid rgb(165 138 194 / 42%);
  border-radius: 50%;
}

.orbit-one {
  transform: translate(-50%, -50%) rotate(-32deg);
}

.orbit-two {
  width: 76%;
  height: 46%;
  border-color: rgb(165 138 194 / 25%);
  transform: translate(-50%, -50%) rotate(54deg);
}

.moon {
  position: absolute;
  z-index: 2;
  border-radius: 50%;
  background: #f1c8da;
  box-shadow: 0 0 17px rgb(239 200 219 / 65%);
}

.moon-one {
  top: 23%;
  right: 23%;
  width: 11px;
  height: 11px;
}

.moon-two {
  bottom: 25%;
  left: 13%;
  width: 7px;
  height: 7px;
  background: #c9b4e1;
}

.art-star {
  position: absolute;
  color: #ad8dbf;
}

.star-one {
  top: 17%;
  left: 21%;
  font-size: 1rem;
}

.star-two {
  right: 12%;
  bottom: 29%;
  font-size: 1.5rem;
}

.star-three {
  top: 39%;
  right: 10%;
  font-size: 2.5rem;
}

.art-caption {
  position: absolute;
  right: -2%;
  bottom: 13%;
  color: #81778d;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 0.86rem;
  font-style: italic;
  line-height: 1.5;
}

@media (max-width: 991.98px) {
  .min-vh-hero {
    min-height: auto;
    padding-top: 5rem;
    padding-bottom: 3rem;
  }

  .dream-art {
    width: min(82%, 350px);
    margin-top: 2rem;
  }

  .welcome-copy {
    text-align: center;
  }

  .welcome-description {
    margin-right: auto;
    margin-left: auto;
  }

  .welcome-copy .d-flex {
    justify-content: center;
  }
}

@media (max-width: 575.98px) {
  .welcome-title {
    font-size: clamp(3.4rem, 16vw, 5rem);
  }

}
</style>
