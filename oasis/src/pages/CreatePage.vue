<script setup>
import { useRouter } from 'vue-router'
import { detailGroups, dreamState } from '../state/dream'

const router = useRouter()

function chooseDetail(option, groupIndex) {
  if (groupIndex !== dreamState.activeDetailGroup) return

  dreamState.details.push(option.id)
  dreamState.activeDetailGroup += 1

  if (dreamState.activeDetailGroup === detailGroups.length) {
    router.replace('/dream')
  }
}
</script>

<template>
  <section class="container create-page">
    <div class="create-content">
      <div class="word-groups">
        <Transition name="detail-transition" mode="out-in">
          <div
            v-if="detailGroups[dreamState.activeDetailGroup]"
            :key="dreamState.activeDetailGroup"
            class="word-options"
            role="group"
            :aria-label="detailGroups[dreamState.activeDetailGroup].title"
          >
            <button
              v-for="option in detailGroups[dreamState.activeDetailGroup].options"
              :key="option.id"
              type="button"
              class="word-button"
              :aria-label="option.label"
              @click="chooseDetail(option, dreamState.activeDetailGroup)"
            >
              <span aria-hidden="true">{{ option.icon }}</span>
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </section>
</template>

<style scoped>
.create-page {
  min-height: 100vh;
  max-width: 1000px;
  padding-top: 4rem;
  padding-bottom: 4rem;
}

.create-content {
  max-width: 440px;
  margin: 0 auto;
}

.word-groups {
  margin-top: 5rem;
}

.word-options {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;
}

.word-button {
  display: grid;
  align-items: center;
  justify-items: center;
  aspect-ratio: 1;
  padding: 0.5rem;
  border: 1px solid rgb(201 184 213 / 62%);
  border-radius: 50%;
  color: #8e819a;
  background: rgb(255 255 255 / 68%);
  font-size: clamp(1.4rem, 4vw, 2.5rem);
  box-shadow: 0 8px 22px rgb(126 103 145 / 6%);
  transition: border-color 180ms ease, background 180ms ease, color 180ms ease, transform 180ms ease, box-shadow 180ms ease;
}

.word-button:hover {
  transform: translateY(-1px);
  border-color: rgb(169 137 193 / 72%);
  color: #715c81;
  box-shadow: 0 10px 26px rgb(126 103 145 / 12%);
}

.word-button.is-selected {
  border-color: #c4a6d8;
  color: #715c81;
  background: linear-gradient(145deg, #eee3f4, #fff5f8);
  box-shadow: 0 0 24px rgb(191 143 242 / 22%);
}

.detail-transition-enter-active,
.detail-transition-leave-active {
  transition: opacity 180ms ease, transform 180ms ease;
}

.detail-transition-enter-from {
  transform: translateY(8px);
  opacity: 0;
}

.detail-transition-leave-to {
  transform: translateY(-8px);
  opacity: 0;
}

@media (max-width: 575.98px) {
  .word-options {
    gap: 0.4rem;
  }
}
</style>
