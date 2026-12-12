
<script setup lang="ts">
import { computed } from "vue";
import { useHead } from "@unhead/vue";
import { useI18n } from 'vue-i18n'
import DownloadButtons from '../components/DownloadButtons.vue'
import NavigationBar from '../components/NavigationBar.vue'
import { useLocale, useLocalePath, useSeo } from "../composables/useSeo";
import { recipes } from "../recipes";
import { canonicalUrl, localePath } from "../seo";

const { t } = useI18n({
  inheritLocale: true
})
const locale = useLocale()
const lp = useLocalePath()

// A few popular recipes linked straight from the home page.
const featuredRecipeIds = [3, 0, 7]
const featuredRecipes = computed(() =>
  featuredRecipeIds
    .map((id) => recipes.find((recipe) => recipe.id === id))
    .filter((recipe) => recipe !== undefined)
    .map((recipe) => ({ id: recipe.id, title: recipe.title[locale.value].trim() })),
)

useSeo(() => ({
  path: "/",
  title: t("meta_title"),
  description: t("meta_description"),
}))

useHead(() => ({
  script: [{
    key: "home-jsonld",
    type: "application/ld+json",
    innerHTML: JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          name: "Just Bread",
          url: canonicalUrl("/"),
          logo: canonicalUrl("/android-chrome-512x512.png"),
          sameAs: ["https://www.instagram.com/justbreadapp/"],
        },
        {
          "@type": "WebSite",
          name: "Just Bread",
          url: canonicalUrl(localePath("/", locale.value)),
          inLanguage: locale.value,
        },
      ],
    }),
  }],
}))

</script>

<template>
  <main class="mx-auto flex w-full max-w-[1360px] flex-col bg-whtite_gray">
    <!-- Hero Section -->
    <div class="flex flex-col items-center justify-between gap-6 px-4 py-8 sm:flex-row sm:gap-12 sm:px-6 sm:py-16">
      <div class="w-full text-center sm:ml-8 sm:w-auto sm:text-left">
        <img class="mx-auto h-20 w-auto sm:mx-0 sm:h-24" src="../assets/Logo_Just_Bread.svg" alt="Just Bread" width="238" height="104" />
        <h1 class="mb-4 mt-4 text-2xl font-semibold sm:text-3xl">
          {{ t('welcome') }}
          <span class="mt-2 block text-base font-normal text-gray_dark sm:text-lg">{{ t('welcome_detail') }}</span>
        </h1>
        <download-buttons class="justify-center sm:justify-start"></download-buttons>
      </div>
      <img class="h-auto max-h-80 w-auto sm:max-h-96" src="../assets/home_1.png" :alt="t('home_screen_alt')" width="440" height="700" fetchpriority="high" />
    </div>

    <img class="hidden h-auto w-full sm:block" src="../assets/home_2.png" :alt="t('sourdough_bread_alt')" width="1360" height="440" loading="lazy" />

    <!-- Main Content Grid -->
    <div class="flex flex-col gap-8 px-4 py-8 sm:gap-12 sm:flex-row sm:px-6 sm:py-16">
      <div class="flex flex-col gap-6 sm:gap-8">
        <!-- Phone Screen 1 -->
        <div class="flex flex-col items-center gap-4 rounded-2xl bg-gray p-6 sm:rounded-3xl sm:p-10">
          <img class="h-auto max-h-80 w-auto sm:max-h-96" src="../assets/home_phone_1.png" :alt="t('recipes_screen_alt')" width="330" height="670" loading="lazy" />
          <p class="text-center text-lg font-semibold sm:text-xl">{{ t('phone_screen_1_description') }}</p>
        </div>

        <!-- Bread Image -->
        <img class="h-auto w-full" src="../assets/home_3.png" :alt="t('bread_preparation_alt')" width="440" height="700" loading="lazy" />

        <!-- Gold Banner -->
        <div class="flex flex-col gap-3 rounded-2xl bg-gold p-5 sm:rounded-3xl sm:p-6">
          <div class="flex items-center gap-3">
            <img class="h-10 w-10 sm:h-12 sm:w-12" src="../assets/logo_white.svg" alt="" width="48" height="48" loading="lazy" />
            <div class="flex w-full items-center justify-between gap-2">
              <p class="font-semibold text-gray_dark">JUSTBREAD</p>
              <p class="text-sm font-medium text-gray_dark sm:text-base">{{ t('modal1_text3') }}</p>
            </div>
          </div>
          <p class="text-xl font-semibold text-gray_dark sm:text-2xl">{{ t('modal1_text1') }}</p>
          <p class="text-base text-gray_dark sm:text-lg">{{ t('modal1_text2') }}</p>
        </div>

        <p class="whitespace-pre-wrap text-xl font-semibold sm:text-2xl">{{ t('modal2_text') }}</p>
      </div>

      <!-- Right Column -->
      <div class="flex flex-col gap-6 sm:gap-8">
        <h2 class="text-3xl font-semibold sm:text-5xl whitespace-pre-wrap">{{ t('text_1') }}</h2>
        <p class="text-xl sm:text-2xl whitespace-pre-wrap">{{ t('text_2') }}</p>

        <img class="h-auto w-full max-w-md" src="../assets/home_4.png" :alt="t('home_baking_alt')" width="555" height="350" loading="lazy" />

        <!-- Phone Screen 2 -->
        <div class="flex flex-col items-center justify-center gap-4 rounded-2xl bg-gray p-6 sm:rounded-3xl sm:p-10">
          <img class="h-auto max-h-80 w-auto sm:max-h-96" src="../assets/home_phone_2.png" :alt="t('knowledge_screen_alt')" width="330" height="670" loading="lazy" />
          <p class="text-center text-lg font-semibold sm:text-xl">{{ t('phone_screen_2_description') }}</p>
        </div>
      </div>
    </div>

    <!-- CTA Section -->
    <section class="mx-4 flex flex-col items-center justify-center gap-6 rounded-2xl bg-white px-6 py-12 text-center sm:mx-6 sm:rounded-3xl sm:py-20" :aria-label="t('baking_section_alt')">
      <p class="text-lg font-semibold sm:text-xl">{{ t('modal7_text_1') }}</p>
      <p class="text-3xl font-semibold sm:text-4xl">{{ t('modal7_text_2') }}</p>
      <download-buttons></download-buttons>
    </section>

    <!-- Phone Screens Carousel -->
    <div class="mt-8 overflow-x-auto px-2 sm:mt-12 sm:px-6">
      <div class="flex gap-3 pb-4 sm:gap-4">
        <div class="flex flex-shrink-0 flex-col items-center gap-4 rounded-2xl bg-gray p-6 sm:rounded-3xl sm:p-8">
          <img class="h-auto w-72 sm:w-80" src="../assets/home_phone_3.png" :alt="t('hydration_screen_alt')" width="330" height="670" loading="lazy" />
          <p class="text-center text-lg font-semibold sm:text-xl">{{ t('phone_screen_3_description') }}</p>
        </div>
        <div class="flex flex-shrink-0 flex-col items-center gap-4 rounded-2xl bg-gray p-6 sm:rounded-3xl sm:p-8">
          <img class="h-auto w-72 sm:w-80" src="../assets/home_phone_4.png" :alt="t('timer_screen_alt')" width="330" height="670" loading="lazy" />
          <p class="text-center text-lg font-semibold sm:text-xl">{{ t('phone_screen_4_description') }}</p>
        </div>
        <div class="flex flex-shrink-0 flex-col items-center gap-4 rounded-2xl bg-gray p-6 sm:rounded-3xl sm:p-8">
          <img class="h-auto w-72 sm:w-80" src="../assets/home_phone_5.png" :alt="t('healthy_recipe_screen_alt')" width="330" height="670" loading="lazy" />
          <p class="text-center text-lg font-semibold sm:text-xl">{{ t('phone_screen_5_description') }}</p>
        </div>
      </div>
    </div>

    <!-- Main Headline -->
    <div class="mt-6 px-4 text-center sm:mt-12 sm:px-6">
      <p class="whitespace-pre-wrap text-3xl font-semibold text-gray_dark sm:text-5xl">{{ t('modal3_text') }}</p>
    </div>

    <!-- Features Section -->
    <div class="mt-6 grid gap-6 px-4 py-8 sm:mt-12 sm:grid-cols-2 sm:gap-8 sm:px-6 sm:py-12">
      <img class="h-auto w-full rounded-2xl object-cover sm:h-full sm:rounded-3xl" src="../assets/home_6.png" :alt="t('homemade_bakes_alt')" width="555" height="416" loading="lazy" />

      <div class="flex flex-col justify-center gap-6 rounded-2xl bg-gold p-6 text-center sm:rounded-3xl sm:p-10">
        <div>
          <p class="text-2xl font-semibold sm:text-3xl">{{ t('modal4_text_1') }}</p>
          <p class="mt-1 text-base sm:text-lg">{{ t('modal4_text_2') }}</p>
        </div>

        <div>
          <p class="text-2xl font-semibold sm:text-3xl">{{ t('modal4_text_3') }}</p>
          <p class="mt-1 text-base sm:text-lg">{{ t('modal4_text_4') }}</p>
        </div>

        <div>
          <p class="text-2xl font-semibold sm:text-3xl">{{ t('modal4_text_5') }}</p>
          <p class="mt-1 text-base sm:text-lg">{{ t('modal4_text_6') }}</p>
        </div>
      </div>
    </div>

    <!-- Info Box -->
    <div class="mx-4 rounded-2xl bg-gray px-6 py-8 text-center sm:mx-6 sm:rounded-3xl sm:px-8 sm:py-10">
      <p class="whitespace-pre-line text-lg sm:text-2xl">{{ t('modal5_text') }}</p>
    </div>

    <!-- Final CTA -->
    <section
      class="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 px-4 py-12 text-center sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-10 sm:px-6 sm:py-16"
      aria-labelledby="home-app-heading"
    >
      <div class="flex min-w-0 flex-col items-center gap-4">
        <h2 id="home-app-heading" class="whitespace-pre-wrap text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl">{{ t('modal6_text_1') }}</h2>
        <p class="text-lg lg:text-xl">{{ t('modal6_text_2') }}</p>
        <p class="text-lg lg:text-xl">{{ t('modal6_text_3') }}</p>
        <div class="flex w-full justify-center">
          <download-buttons></download-buttons>
        </div>
      </div>

      <div class="mx-auto flex min-w-0 flex-col items-center gap-4 rounded-2xl bg-gray p-6 sm:rounded-3xl sm:p-8">
        <img class="h-auto max-h-80 w-auto sm:max-h-96" src="../assets/home_phone_6.png" :alt="t('app_home_screen_alt')" width="330" height="670" loading="lazy" />
        <p class="text-center text-lg font-semibold sm:text-xl">{{ t('phone_screen_6_description') }}</p>
      </div>
    </section>

    <!-- Recipe Gallery -->
    <div class="overflow-x-auto px-2 py-8 sm:px-6">
      <div class="flex gap-2 pb-4 sm:gap-4">
        <img class="flex-shrink-0" src="../assets/home_7.png" :alt="t('recipe_image_alt')" width="325" height="325" loading="lazy" />
        <img class="flex-shrink-0" src="../assets/home_8.png" :alt="t('recipe_image_alt')" width="325" height="325" loading="lazy" />
        <img class="flex-shrink-0" src="../assets/home_9.png" :alt="t('recipe_image_alt')" width="325" height="325" loading="lazy" />
        <img class="flex-shrink-0" src="../assets/home_10.png" :alt="t('recipe_image_alt')" width="325" height="325" loading="lazy" />
      </div>
    </div>

    <section class="relative mx-6 mt-12 overflow-hidden sm:mx-12 lg:mx-20" aria-labelledby="home-tools-heading">
      <div class="relative rounded-3xl bg-gold p-8 sm:p-10 lg:p-12">

        <div class="relative z-10">
          <header class="max-w-2xl">
            <p class="text-sm font-semibold uppercase tracking-widest text-[#2B2118]">{{ t('tools_eyebrow') }}</p>
            <h2 id="home-tools-heading" class="mt-3 text-4xl font-semibold text-[#2B2118] lg:text-5xl">{{ t('tools_title') }}</h2>
            <p class="mt-4 text-lg leading-relaxed text-[#2B2118]">{{ t('tools_intro') }}</p>
          </header>

          <div class="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-8">
            <RouterLink
              :to="lp('/hydration-calculator')"
              class="group flex flex-col overflow-hidden rounded-2xl bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray_dark"
            >
              <div class="flex h-full flex-col p-8 sm:p-10">
                <span class="text-sm font-semibold uppercase tracking-widest text-gray_dark">{{ t('calculator_badge') }}</span>
                <h3 class="mt-5 text-2xl font-semibold text-gray_dark sm:text-3xl">{{ t('hydration_card_title') }}</h3>
                <p class="mt-4 flex-1 text-base leading-relaxed text-gray_dark sm:text-lg">{{ t('hydration_card_text') }}</p>
                <span class="mt-8 inline-flex items-center gap-1 font-semibold text-gray_dark transition-all group-hover:gap-2">
                  {{ t('hydration_card_link') }} <span class="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              </div>
              <div class="h-1 w-full bg-gold opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </RouterLink>

            <RouterLink
              :to="lp('/pizza-calculator')"
              class="group flex flex-col overflow-hidden rounded-2xl bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray_dark"
            >
              <div class="flex h-full flex-col p-8 sm:p-10">
                <span class="text-sm font-semibold uppercase tracking-widest text-gray_dark">{{ t('calculator_badge') }}</span>
                <h3 class="mt-5 text-2xl font-semibold text-gray_dark sm:text-3xl">{{ t('pizza_card_title') }}</h3>
                <p class="mt-4 flex-1 text-base leading-relaxed text-gray_dark sm:text-lg">{{ t('pizza_card_text') }}</p>
                <span class="mt-8 inline-flex items-center gap-1 font-semibold text-gray_dark transition-all group-hover:gap-2">
                  {{ t('pizza_card_link') }} <span class="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              </div>
              <div class="h-1 w-full bg-gold opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <section class="mx-6 mb-12 mt-8 rounded-3xl bg-gray/50 p-8 sm:mx-12 sm:p-10 lg:mx-20" aria-labelledby="home-recipes-heading">
      <div class="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p class="text-sm font-semibold uppercase tracking-widest text-gray_dark">{{ t('recipes_badge') }}</p>
          <h2 id="home-recipes-heading" class="mt-2 text-2xl font-semibold text-gray_dark sm:text-3xl">{{ t('recipes_card_title') }}</h2>
          <p class="mt-3 max-w-2xl text-base leading-relaxed text-gray_dark sm:text-lg">{{ t('recipes_card_text') }}</p>
          <p id="home-featured-recipes" class="mt-5 text-sm font-semibold text-gray_dark">{{ t('featured_recipes') }}</p>
          <ul class="mt-2 flex flex-wrap gap-x-5 gap-y-1" aria-labelledby="home-featured-recipes">
            <li v-for="recipe in featuredRecipes" :key="recipe.id">
              <RouterLink
                :to="lp(`/recipes/${recipe.id}`)"
                class="inline-flex min-h-11 items-center font-semibold text-brown underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray_dark"
              >{{ recipe.title }}</RouterLink>
            </li>
          </ul>
        </div>
        <RouterLink
          :to="lp('/recipes')"
          class="group inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-4 font-semibold text-gray_dark shadow-sm transition-all hover:gap-3 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray_dark"
        >
          {{ t('recipes_card_link') }} <span class="transition-transform group-hover:translate-x-1">→</span>
        </RouterLink>
      </div>
    </section>

    <navigation-bar></navigation-bar>

  </main>



</template>

<style scoped>

</style>

<i18n lang="yaml">
en:
  home_screen_alt: Just Bread app screen showing home-baking recipes
  sourdough_bread_alt: Homemade sourdough bread
  recipes_screen_alt: App screen showing a list of tried-and-tested recipes
  bread_preparation_alt: Preparing homemade bread
  home_baking_alt: Baking bread at home
  knowledge_screen_alt: The app's bread-baking guide
  baking_section_alt: Baking bread with Just Bread
  hydration_screen_alt: Hydration calculator in the Just Bread app
  timer_screen_alt: Baking timer in the Just Bread app
  healthy_recipe_screen_alt: Wholesome bread recipe in the Just Bread app
  homemade_bakes_alt: Homemade bakes made with Just Bread
  app_home_screen_alt: Just Bread app home screen
  recipe_image_alt: A recipe from the Just Bread app
  tools_eyebrow: Baking calculators
  tools_title: Calculators for home baking
  tools_intro: Calculate the hydration of your dough or the ingredients for Neapolitan pizza.
  recipes_badge: Recipes
  calculator_badge: Calculator
  recipes_card_title: Homemade baking recipes
  recipes_card_text: Explore the recipe list and find a tried-and-tested recipe for bread, rolls, or pizza.
  featured_recipes: "Popular recipes:"
  meta_title: Just Bread – homemade bread recipes and dough calculators
  meta_description: Homemade bread and pizza recipes, a pizza dough calculator and a bread hydration calculator. Just Bread helps you bake at home, on the web and in the app.
  welcome_detail: Bread recipes and dough calculators in one app
  recipes_card_link: Browse all recipes
  hydration_card_title: Dough hydration calculator
  hydration_card_text: Calculate your dough's hydration and find the right ratio of water to flour.
  hydration_card_link: Open the hydration calculator
  pizza_card_title: Neapolitan pizza dough calculator
  pizza_card_text: Calculate the flour, water, salt, and yeast for your pizza dough.
  pizza_card_link: Open the pizza calculator
  welcome: |
    Healthy, delicious bread
    at home
  phone_screen_1_description: Carefully selected, tried-and-tested recipes
  phone_screen_2_description: A guide to bread baking
  phone_screen_3_description: Simple hydration calculator
  phone_screen_4_description: Timer with notifications
  phone_screen_5_description: Simple recipes for wholesome baking
  phone_screen_6_description: The app's home screen
  modal1_text1: Easy as pie!
  modal1_text2: Take warm rolls straight from the oven.
  modal1_text3: Delicious!
  text_1: |
    Baking bread at home doesn't have to be difficult,
    even if you're just starting out!
  text_2: |
    The Just Bread app guides you
    through the whole process, step by step.
  modal2_text: |
    Baking is our passion. With Just Bread,
    you can make delicious pizza, sourdough bread
    and sweet treats.
  modal3_text: |
    More than 2,000 downloads
    on iOS and Android
  modal4_text_1: 75% of users
  modal4_text_2: are based abroad
  modal4_text_3: 42,000 interactions
  modal4_text_4: with the app on iOS
  modal4_text_5: 7 recipes
  modal4_text_6: currently available in the app
  modal5_text: |
    Just Bread ranked among the top 100 apps
    in the Food category on the App Store
  modal6_text_1: |
    Just Bread is an app for everyone
    who loves homemade baking.
  modal6_text_2: Rated 5/5 on the App Store
  modal6_text_3: Rated 4.5/5 on Google Play
  modal7_text_1: Hungry? What are you waiting for?
  modal7_text_2: Start baking with Just Bread!

pl:
  home_screen_alt: Ekran aplikacji Just Bread z przepisami na domowe pieczywo
  sourdough_bread_alt: Domowy chleb na zakwasie
  recipes_screen_alt: Ekran aplikacji z listą sprawdzonych przepisów
  bread_preparation_alt: Przygotowywanie domowego pieczywa
  home_baking_alt: Wypiekanie chleba w domu
  knowledge_screen_alt: Baza wiedzy o pieczeniu chleba w aplikacji
  baking_section_alt: Pieczenie chleba z Just Bread
  hydration_screen_alt: Kalkulator hydratacji w aplikacji Just Bread
  timer_screen_alt: Minutnik do pieczenia w aplikacji Just Bread
  healthy_recipe_screen_alt: Przepis na zdrowe pieczywo w aplikacji Just Bread
  homemade_bakes_alt: Domowe wypieki przygotowane z Just Bread
  app_home_screen_alt: Ekran główny aplikacji Just Bread
  recipe_image_alt: Przepis z aplikacji Just Bread
  tools_eyebrow: Kalkulatory do pieczenia
  tools_title: Kalkulatory do domowego pieczenia
  tools_intro: Oblicz hydratację ciasta lub składniki na pizzę neapolitańską.
  recipes_badge: Przepisy
  calculator_badge: Kalkulator
  recipes_card_title: Przepisy na domowe wypieki
  recipes_card_text: Znajdź sprawdzony przepis na chleb, bułki lub pizzę na liście przepisów Just Bread.
  featured_recipes: "Popularne przepisy:"
  meta_title: Just Bread – domowe pieczenie chleba, przepisy i kalkulatory
  meta_description: Przepisy na domowe pieczywo i pizzę, kalkulator ciasta na pizzę i kalkulator hydratacji. Just Bread pomaga piec w domu – na stronie i w aplikacji.
  welcome_detail: Przepisy na domowe pieczywo i kalkulatory ciasta w jednej aplikacji
  recipes_card_link: Zobacz listę przepisów
  hydration_card_title: Kalkulator hydratacji ciasta
  hydration_card_text: Oblicz hydratację ciasta i dobierz odpowiednią proporcję wody do mąki.
  hydration_card_link: Otwórz kalkulator hydratacji
  pizza_card_title: Kalkulator ciasta na pizzę neapolitańską
  pizza_card_text: Oblicz ilość mąki, wody, soli i drożdży potrzebnych do przygotowania ciasta na pizzę.
  pizza_card_link: Otwórz kalkulator pizzy
  welcome: |
    Zdrowy i pyszny chleb
    w Twoim domu
  phone_screen_1_description: Wybrane i sprawdzone przepisy
  phone_screen_2_description: Baza wiedzy o chlebie
  phone_screen_3_description: Prosty kalkulator hydratacji
  phone_screen_4_description: Minutnik w formie powiadomień
  phone_screen_5_description: Przejrzyste, łatwe i zdrowe przepisy
  phone_screen_6_description: Ekran główny aplikacji
  modal1_text1: Proste jak bułka z masłem!
  modal1_text2: Wyjmij ciepłe bułeczki z piekarnika.
  modal1_text3: Mniam!
  text_1: |
    Pieczenie domowego chleba
    nie musi być trudne!
    Nawet jeśli jesteś
    początkującym piekarzem!
  text_2: |
    Aplikacja Just Bread poprowadzi
    Cię krok po kroku przez cały proces.
  modal2_text: |
    Pieczenie to nasza pasja. Z Just Bread
    przygotujesz pyszną pizzę, chleb na zakwasie
    oraz słodkie przekąski.
  modal3_text: |
    Ponad 2000 pobrań aplikacji
    na iOS i Androida
  modal4_text_1: 75% użytkowników
  modal4_text_2: to użytkownicy z zagranicy
  modal4_text_3: 42 000 interakcji
  modal4_text_4: z aplikacją na iOS
  modal4_text_5: 7 przepisów
  modal4_text_6: dostępnych obecnie w aplikacji
  modal5_text: |
    Just Bread trafił do pierwszej setki aplikacji
    w kategorii Jedzenie i napoje w App Store!
  modal6_text_1: |
    Just Bread to aplikacja stworzona
    dla wszystkich miłośników
    domowych wypieków.
  modal6_text_2: Ocena 5/5 w App Store
  modal6_text_3: Ocena 4,5/5 w Google Play
  modal7_text_1: Masz apetyt? Na co czekasz?
  modal7_text_2: Zacznij piec z Just Bread!
</i18n>