import { createRouter, createWebHistory } from 'vue-router'

import WelcomePage from '../pages/WelcomePage.vue'
import FlowPage from '../pages/FlowPage.vue'
import ChoosePage from '../pages/ChoosePage.vue'
import DreamPage from '../pages/DreamPage.vue'
import AccessibilityPage from '../pages/AccessibilityPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'welcome', component: WelcomePage },
    { path: '/play', name: 'play', component: FlowPage },
    { path: '/choose', name: 'choose', component: ChoosePage },
    { path: '/question', redirect: '/play' },
    { path: '/create', redirect: '/play' },
    { path: '/dream', name: 'dream', component: DreamPage },
    { path: '/accessibility', name: 'accessibility', component: AccessibilityPage },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
