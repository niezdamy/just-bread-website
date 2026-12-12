<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useHead } from "@unhead/vue";
import { useI18n } from "vue-i18n";
import NavigationBar from "../components/NavigationBar.vue";
import { canonicalUrl } from "../seo";

const { t } = useI18n({ inheritLocale: true });
const pageUrl = canonicalUrl("/hydration-calculator");

useHead({
  title: "Kalkulator hydratacji ciasta chlebowego | Just Bread",
  meta: [
    { name: "description", content: "Kalkulator hydratacji ciasta chlebowego na zakwasie i drożdżach. Oblicz ilość mąki, wody, zakwasu i soli z uwzględnieniem hydratacji zakwasu." },
    { property: "og:title", content: "Kalkulator hydratacji ciasta chlebowego | Just Bread" },
    { property: "og:description", content: "Oblicz składniki ciasta na zakwasie lub drożdżach, z uwzględnieniem wody i mąki z zakwasu." },
    { property: "og:type", content: "website" },
    { property: "og:url", content: pageUrl },
    { name: "twitter:card", content: "summary" },
  ],
  link: [{ rel: "canonical", href: pageUrl }],
  script: [{
    type: "application/ld+json",
    innerHTML: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Kalkulator hydratacji ciasta chlebowego",
      description: "Kalkulator składników ciasta chlebowego na zakwasie i drożdżach.",
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      inLanguage: "pl",
    }),
  }, {
    type: "application/ld+json",
    innerHTML: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Jak oblicza się hydratację?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Podziel całkowitą ilość wody przez całkowitą ilość mąki i pomnóż wynik przez 100. Przy wypieku na zakwasie uwzględnij wodę i mąkę znajdujące się w zakwasie.",
          },
        },
        {
          "@type": "Question",
          name: "Dlaczego kalkulator odejmuje mąkę i wodę z zakwasu?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Zakwas składa się z mąki i wody. Jego skład jest już częścią całej receptury, więc odjęcie tych ilości zapobiega podwójnemu dodaniu składników.",
          },
        },
        {
          "@type": "Question",
          name: "Jaką hydratację wybrać?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Zacznij od około 65% dla ciasta drożdżowego lub 70% dla ciasta na zakwasie, a potem zmieniaj wartość małymi krokami zależnie od mąki, techniki i oczekiwanego efektu.",
          },
        },
      ],
    }),
  }],
});

const bakeType = ref<"sourdough" | "yeast">("sourdough");
const flour = ref(500);
const hydration = ref(75);
const sourdoughPercentage = ref(20);
const sourdoughHydration = ref(100);
const saltPercentage = ref(2);
const showSourdoughSettings = ref(false);

watch(bakeType, (type) => {
  hydration.value = type === "sourdough" ? 75 : 65;
});

const sourdoughAmount = computed(() => flour.value * sourdoughPercentage.value / 100);
const sourdoughFlour = computed(() => sourdoughAmount.value / (1 + sourdoughHydration.value / 100));
const sourdoughWater = computed(() => sourdoughAmount.value - sourdoughFlour.value);
const totalWater = computed(() => flour.value * hydration.value / 100);
const addedFlour = computed(() => Math.max(0, flour.value - sourdoughFlour.value));
const addedWater = computed(() => Math.max(0, totalWater.value - sourdoughWater.value));
const salt = computed(() => flour.value * saltPercentage.value / 100);

function formatWeight(value: number | string) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return "0.0";
  }

  return numericValue < 10 ? numericValue.toFixed(1) : Math.round(numericValue).toString();
}

function resetCalculator() {
  bakeType.value = "sourdough";
  flour.value = 500;
  hydration.value = 75;
  sourdoughPercentage.value = 20;
  sourdoughHydration.value = 100;
  saltPercentage.value = 2;
  showSourdoughSettings.value = false;
}
</script>

<template>
  <main class="min-h-screen bg-whtite_gray text-gray_dark">
    <header class="relative overflow-hidden bg-gradient-to-br from-gold to-gold px-6 py-16 text-center text-[#2B2118] sm:py-24">
      <div class="absolute -right-20 top-0 h-72 w-72 rounded-full bg-gold/20 blur-3xl" aria-hidden="true"></div>
      <div class="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-gold/10 blur-2xl" aria-hidden="true"></div>
      <div class="relative z-10">
        <p class="text-sm font-semibold uppercase tracking-widest">Just Bread</p>
        <h1 class="mt-4 text-4xl font-semibold sm:text-5xl">{{ t("title") }}</h1>
        <p class="mx-auto mt-5 max-w-xl text-base sm:text-lg">{{ t("subtitle") }}</p>
      </div>
    </header>

    <section class="mx-auto grid max-w-5xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:py-16">
      <form class="group/form relative min-w-0 border border-gold/20 bg-white p-6 shadow-lg sm:p-8 transition-all duration-500 hover:shadow-xl hover:border-gold/40" @submit.prevent>
        <div class="absolute -top-6 -left-6 h-32 w-32 rounded-full bg-gold/5 blur-2xl group-hover/form:bg-gold/10 transition-all duration-500" aria-hidden="true"></div>
        <h2 class="relative text-2xl font-semibold text-gray_dark">{{ t("settings") }}</h2>

        <div class="mt-7 space-y-6">
          <fieldset class="group/fieldset">
            <legend class="font-semibold text-gray_dark text-sm uppercase tracking-wide mb-3">{{ t("bake_type") }}</legend>
            <div class="grid grid-cols-2 gap-3">
              <label class="cursor-pointer relative group/radio border-2 border-gold/30 p-4 text-center font-medium transition-all duration-300 hover:border-gold/60 has-[:checked]:border-gold has-[:checked]:bg-gradient-to-br has-[:checked]:from-gold/10 has-[:checked]:to-gold/5 has-[:checked]:shadow-md">
                <input v-model="bakeType" class="sr-only" type="radio" value="sourdough" />
                <span class="relative">{{ t("sourdough") }}</span>
              </label>
              <label class="cursor-pointer relative group/radio border-2 border-gold/30 p-4 text-center font-medium transition-all duration-300 hover:border-gold/60 has-[:checked]:border-gold has-[:checked]:bg-gradient-to-br has-[:checked]:from-gold/10 has-[:checked]:to-gold/5 has-[:checked]:shadow-md">
                <input v-model="bakeType" class="sr-only" type="radio" value="yeast" />
                <span class="relative">{{ t("yeast") }}</span>
              </label>
            </div>
          </fieldset>

          <label class="group/input block">
            <span class="font-semibold text-gray_dark text-sm uppercase tracking-wide">{{ t("flour") }}</span>
            <input v-model.number="flour" class="mt-3 block w-full border-2 border-gold/30 bg-white px-4 py-3 font-medium text-gray_dark hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all duration-300" data-testid="flour-amount" type="number" min="100" max="5000" step="10" />
          </label>

          <label class="group/slider block">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-gray_dark text-sm uppercase tracking-wide">{{ t("hydration") }}</span>
              <span class="font-semibold text-gray_dark tabular-nums">{{ hydration }}%</span>
            </div>
            <input v-model.number="hydration" class="mt-3 block w-full h-2 bg-gold/20 rounded-full accent-gold cursor-pointer" type="range" :min="bakeType === 'sourdough' ? 60 : 50" :max="bakeType === 'sourdough' ? 100 : 80" step="1" />
          </label>

          <template v-if="bakeType === 'sourdough'">
            <label class="group/slider block">
              <div class="flex items-center justify-between">
                <span class="font-semibold text-gray_dark text-sm uppercase tracking-wide">{{ t("sourdough_percentage") }}</span>
                <span class="font-semibold text-gray_dark tabular-nums">{{ sourdoughPercentage }}%</span>
              </div>
              <input v-model.number="sourdoughPercentage" class="mt-3 block w-full h-2 bg-gold/20 rounded-full accent-gold cursor-pointer" data-testid="sourdough-percentage" type="range" min="0" max="50" step="1" />
            </label>
          </template>

          <label class="group/slider block">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-gray_dark text-sm uppercase tracking-wide">{{ t("salt") }}</span>
              <span class="font-semibold text-gray_dark tabular-nums">{{ saltPercentage }}%</span>
            </div>
            <input v-model.number="saltPercentage" class="mt-3 block w-full h-2 bg-gold/20 rounded-full accent-gold cursor-pointer" type="range" min="1" max="3" step="0.1" />
          </label>
        </div>

        <div class="mt-8 flex flex-wrap gap-3">
          <button class="bg-gradient-to-r from-gold to-gold/80 px-6 py-3 font-semibold text-[#2B2118] hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300" type="button" @click="resetCalculator">
            {{ t("reset") }}
          </button>
          <button v-if="bakeType === 'sourdough'" class="border-2 border-gold/30 px-6 py-3 font-semibold text-gray_dark hover:border-gold/60 hover:bg-gold/5 transition-all duration-300" data-testid="sourdough-settings-toggle" type="button" :aria-expanded="showSourdoughSettings" @click="showSourdoughSettings = !showSourdoughSettings">
            {{ t("sourdough_settings") }}
          </button>
        </div>

        <section v-if="bakeType === 'sourdough' && showSourdoughSettings" class="mt-6 p-4 border-l-4 border-gold bg-gold/5 rounded-r-lg" data-testid="sourdough-settings-panel">
          <label class="block">
            <span class="font-semibold text-gray_dark text-sm uppercase tracking-wide">{{ t("sourdough_hydration") }}</span>
            <div class="mt-3 flex items-center justify-between mb-2">
              <span class="font-semibold text-gray_dark tabular-nums">{{ sourdoughHydration }}%</span>
            </div>
            <input v-model.number="sourdoughHydration" class="mt-2 block w-full h-2 bg-gold/20 rounded-full accent-gold cursor-pointer" type="range" min="50" max="150" step="5" />
            <span class="mt-3 block text-sm font-medium text-gray_dark">{{ t("sourdough_ratio", { flour: formatWeight(sourdoughFlour), water: formatWeight(sourdoughWater) }) }}</span>
          </label>
        </section>
      </form>

      <section class="relative overflow-hidden rounded-lg min-w-0 bg-gradient-to-br from-gold/5 to-gold/10 p-6 shadow-lg sm:p-8 border border-gold/20 transition-all duration-500 hover:shadow-xl hover:border-gold/40" aria-live="polite" aria-labelledby="recipe-title">
        <div class="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl" aria-hidden="true"></div>
        <div class="relative z-10">
          <div class="flex items-baseline justify-between mb-2">
            <p class="text-xs font-semibold uppercase tracking-widest text-gray_dark">{{ t(bakeType) }}</p>
            <span class="text-5xl opacity-20">🍞</span>
          </div>
          <h2 id="recipe-title" class="text-2xl font-semibold text-gray_dark">{{ t("ingredients") }}</h2>
          <p class="mt-3 text-sm font-medium text-gray_dark">{{ t("recipe_for", { flour: formatWeight(flour), hydration }) }}</p>

          <dl class="mt-8 space-y-3">
            <div class="group/item p-4 bg-white/50 hover:bg-white/80 rounded-lg transition-all duration-300 hover:shadow-md">
              <div class="flex items-center justify-between">
                <dt class="font-semibold text-gray_dark">{{ t("flour_to_add") }}</dt>
                <dd class="text-2xl font-semibold text-gray_dark tabular-nums">{{ formatWeight(bakeType === "sourdough" ? addedFlour : flour) }} g</dd>
              </div>
            </div>
            <div class="group/item p-4 bg-white/50 hover:bg-white/80 rounded-lg transition-all duration-300 hover:shadow-md">
              <div class="flex items-center justify-between">
                <dt class="font-semibold text-gray_dark">{{ t("water_to_add") }}</dt>
                <dd class="text-2xl font-semibold text-gray_dark tabular-nums">{{ formatWeight(bakeType === "sourdough" ? addedWater : totalWater) }} g</dd>
              </div>
            </div>
            <div v-if="bakeType === 'sourdough'" class="group/item p-4 bg-white/50 hover:bg-white/80 rounded-lg transition-all duration-300 hover:shadow-md">
              <div class="flex items-center justify-between">
                <dt class="font-semibold text-gray_dark">{{ t("sourdough_amount") }}</dt>
                <dd class="text-2xl font-semibold text-gray_dark tabular-nums">{{ formatWeight(sourdoughAmount) }} g</dd>
              </div>
            </div>
            <div class="group/item p-4 bg-white/50 hover:bg-white/80 rounded-lg transition-all duration-300 hover:shadow-md">
              <div class="flex items-center justify-between">
                <dt class="font-semibold text-gray_dark">{{ t("salt") }}</dt>
                <dd class="text-2xl font-semibold text-gray_dark tabular-nums">{{ formatWeight(salt) }} g</dd>
              </div>
            </div>
          </dl>

          <aside v-if="bakeType === 'sourdough'" class="mt-8 p-4 border-l-4 border-gold bg-gold/5 rounded-r-lg">
            <h3 class="font-semibold text-gray_dark">{{ t("sourdough_note_title") }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-gray_dark">{{ t("sourdough_note", { flour: formatWeight(sourdoughFlour), water: formatWeight(sourdoughWater) }) }}</p>
          </aside>

          <aside class="mt-8 p-4 border-l-4 border-gold bg-gold/5 rounded-r-lg">
            <h3 class="font-semibold text-gray_dark">{{ t("guide_title") }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-gray_dark">{{ t("guide_summary") }}</p>
            <router-link class="mt-4 inline-block rounded bg-gradient-to-r from-gold to-gold/80 px-4 py-2 font-semibold text-[#2B2118] transition-all duration-300 hover:scale-105 hover:shadow-md" to="/hydration-guide">{{ t("guide_link") }}</router-link>
          </aside>
        </div>
      </section>
    </section>

    <article class="mx-auto max-w-3xl space-y-14 px-6 pb-12 sm:pb-16">
      <section aria-labelledby="calculator-method-heading" class="group/article p-6 sm:p-8 bg-gradient-to-br from-white to-gray/30 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 id="calculator-method-heading" class="text-2xl font-semibold text-gray_dark">{{ t("method_title") }}</h2>
        <p class="mt-4 leading-relaxed text-gray_dark">{{ t("method_text") }}</p>
      </section>

      <section aria-labelledby="hydration-calculator-faq-heading" class="group/article p-6 sm:p-8 bg-gradient-to-br from-white to-gray/30 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 id="hydration-calculator-faq-heading" class="text-2xl font-semibold text-gray_dark">{{ t("faq_title") }}</h2>
        <div class="mt-5 divide-y divide-gold/20">
          <section v-for="item in ['formula', 'starter', 'percentage']" :key="item" class="py-5 group/faq hover:bg-gold/5 px-2 rounded transition-colors duration-300">
            <h3 class="font-semibold text-gray_dark">{{ t(`faq_${item}_question`) }}</h3>
            <p class="mt-2 leading-relaxed text-gray_dark">{{ t(`faq_${item}_answer`) }}</p>
          </section>
        </div>
      </section>
    </article>
    <NavigationBar />
  </main>
</template>

<i18n lang="yaml">
en:
  title: Bread hydration calculator
  subtitle: Set the hydration for yeasted or sourdough bread and get the exact ingredient weights.
  settings: Dough settings
  bake_type: Bread type
  sourdough: Sourdough bread
  yeast: Yeasted bread
  flour: Total flour (g)
  hydration: Final dough hydration
  sourdough_hint: Higher hydration helps create a more open crumb.
  yeast_hint: Start at 65% for an easy-to-handle dough.
  sourdough_settings: Starter parameters
  sourdough_hydration: Sourdough hydration
  sourdough_percentage: Starter amount
  sourdough_amount_hint: "This is {amount} g of starter."
  sourdough_ratio: "In this starter: {flour} g flour and {water} g water."
  salt: Salt
  reset: Reset settings
  ingredients: Your ingredients
  recipe_for: "For {flour} g of flour at {hydration}% hydration"
  flour_to_add: Flour to add
  water_to_add: Water to add
  sourdough_amount: Ripe sourdough starter
  sourdough_note_title: Included in the starter
  sourdough_note: "The starter contains {flour} g flour and {water} g water. These amounts are already deducted above."
  guide_title: What is dough hydration?
  guide_summary: Learn how hydration affects dough and find typical ranges for bread, pizza and sourdough baking.
  guide_link: Read the hydration guide
  method_title: How the hydration calculator works
  method_text: Hydration is the ratio of all water to all flour, expressed as a percentage. For sourdough dough, this calculator includes the flour and water already contained in the starter before showing the ingredients to add.
  faq_title: Hydration calculator FAQ
  faq_formula_question: How is hydration calculated?
  faq_formula_answer: Divide the total water by the total flour and multiply by 100. Include the water and flour in the starter when you bake with sourdough.
  faq_starter_question: Why does the calculator subtract flour and water from the starter?
  faq_starter_answer: Starter is made from flour and water. Its contribution is already part of the total recipe, so subtracting it prevents adding the same ingredients twice.
  faq_percentage_question: What hydration percentage should I choose?
  faq_percentage_answer: Start around 65% for yeasted dough or 70% for sourdough, then adjust in small steps based on flour, technique, and the result you want.
pl:
  title: Kalkulator hydratacji chleba
  subtitle: Ustaw hydratację wypieku na zakwasie lub drożdżach i poznaj dokładne ilości składników.
  settings: Ustawienia ciasta
  bake_type: Rodzaj wypieku
  sourdough: Wypiek na zakwasie
  yeast: Wypiek na drożdżach
  flour: Całkowita ilość mąki (g)
  hydration: Hydratacja ciasta
  sourdough_hint: Wyższa hydratacja pomaga uzyskać bardziej otwarty miękisz.
  yeast_hint: Zacznij od 65%, aby ciasto było łatwe w obróbce.
  sourdough_settings: Parametry zakwasu
  sourdough_hydration: Hydratacja zakwasu
  sourdough_percentage: Ilość zakwasu
  sourdough_amount_hint: "To odpowiada {amount} g zakwasu."
  sourdough_ratio: "W tym zakwasie: {flour} g mąki i {water} g wody."
  salt: Sól
  reset: Przywróć ustawienia
  ingredients: Twoje składniki
  recipe_for: "Na {flour} g mąki i {hydration}% hydratacji"
  flour_to_add: Mąka do dodania
  water_to_add: Woda do dodania
  sourdough_amount: Dojrzały zakwas
  sourdough_note_title: Skład zakwasu
  sourdough_note: "Zakwas zawiera {flour} g mąki i {water} g wody. Te ilości zostały już odjęte powyżej."
  guide_title: Czym jest hydratacja ciasta?
  guide_summary: Dowiedz się, jak hydratacja wpływa na ciasto i poznaj typowe wartości dla chleba, pizzy oraz wypieków na zakwasie.
  guide_link: Przeczytaj poradnik o hydratacji
  method_title: Jak działa kalkulator hydratacji?
  method_text: Hydratacja to stosunek całej wody do całej mąki, wyrażony w procentach. W cieście na zakwasie kalkulator uwzględnia mąkę i wodę zawarte już w zakwasie, zanim pokaże składniki do dodania.
  faq_title: Pytania o kalkulator hydratacji
  faq_formula_question: Jak oblicza się hydratację?
  faq_formula_answer: Podziel całkowitą ilość wody przez całkowitą ilość mąki i pomnóż wynik przez 100. Przy wypieku na zakwasie uwzględnij wodę i mąkę znajdujące się w zakwasie.
  faq_starter_question: Dlaczego kalkulator odejmuje mąkę i wodę z zakwasu?
  faq_starter_answer: Zakwas składa się z mąki i wody. Jego skład jest już częścią całej receptury, więc odjęcie tych ilości zapobiega podwójnemu dodaniu składników.
  faq_percentage_question: Jaką hydratację wybrać?
  faq_percentage_answer: Zacznij od około 65% dla ciasta drożdżowego lub 70% dla ciasta na zakwasie, a potem zmieniaj wartość małymi krokami zależnie od mąki, techniki i oczekiwanego efektu.
</i18n>