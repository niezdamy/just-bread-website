<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useLocale, useLocalePath } from '../composables/useSeo'
import { localePath, stripLocale } from '../seo'

const { t } = useI18n({
  inheritLocale: true
})

const route = useRoute()
const locale = useLocale()
const to = useLocalePath()
const currentPath = computed(() => stripLocale(route.path))
const otherLocale = computed(() => (locale.value === 'pl' ? 'en' : 'pl'))

const links = [
  { to: '/', label: 'home' },
  { to: '/pizza-calculator', label: 'pizzaCalculator' },
  { to: '/hydration-calculator', label: 'hydrationCalculator' },
  { to: '/hydration-guide', label: 'hydrationGuide' },
  { to: '/recipes', label: 'recipes', matchChildren: true },
  { to: '/faq', label: 'faq' },
  { to: '/contact', label: 'contact' },
  { to: '/privacy', label: 'privacyPolicy' },
]

function isActive(link: { to: string; matchChildren?: boolean }) {
  return link.matchChildren ? currentPath.value.startsWith(link.to) : currentPath.value === link.to
}

</script>

<template>
  <div class="flex flex-wrap justify-center bg-white font-semibold">
    <router-link v-for="link in links" :key="link.to" :to="to(link.to)" :aria-current="isActive(link) ? 'page' : undefined">
      <p
        class="m-4 decoration-gold decoration-2 underline-offset-8 sm:m-8"
        :class="{ underline: isActive(link) }"
      >{{ t(link.label) }}</p>
    </router-link>
    <router-link
      :to="localePath(currentPath, otherLocale)"
      :hreflang="otherLocale"
      :lang="otherLocale"
    >
      <p class="m-4 sm:m-8">{{ t('otherLanguage') }}</p>
    </router-link>
    <a href="https://www.instagram.com/justbreadapp/" :aria-label="t('instagram')"><img class="m-8" src="../assets/instagram.svg" alt="" width="22" height="22" loading="lazy" /></a>
  </div>
</template>

<i18n lang="yaml">
  en:
    home: Home
    pizzaCalculator: Pizza calculator
    hydrationCalculator: Hydration calculator
    hydrationGuide: Hydration guide
    recipes: Recipes
    faq: FAQ
    contact: Contact
    privacyPolicy: Privacy Policy
    instagram: Just Bread on Instagram
    otherLanguage: Polski

  pl:
    home: Strona główna
    pizzaCalculator: Kalkulator pizzy
    hydrationCalculator: Kalkulator hydratacji
    hydrationGuide: Poradnik o hydratacji
    recipes: Przepisy
    faq: FAQ
    contact: Kontakt
    privacyPolicy: Polityka prywatności
    instagram: Just Bread na Instagramie
    otherLanguage: English
</i18n>
