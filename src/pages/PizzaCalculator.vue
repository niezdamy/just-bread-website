<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useHead } from "@unhead/vue";
import { useI18n } from "vue-i18n";
import NavigationBar from "../components/NavigationBar.vue";
import { canonicalUrl } from "../seo";

const { t } = useI18n({ inheritLocale: true });
const pageUrl = canonicalUrl("/pizza-calculator");

useHead({
  title: "Kalkulator ciasta na pizzę | Just Bread",
  meta: [
    { name: "description", content: "Oblicz składniki ciasta na pizzę neapolitańską, klasyczną lub rzymską dla wybranej liczby porcji i masy kulek." },
    { property: "og:title", content: "Kalkulator ciasta na pizzę | Just Bread" },
    { property: "og:description", content: "Oblicz składniki ciasta na pizzę neapolitańską, klasyczną lub rzymską." },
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
      name: "Kalkulator ciasta na pizzę",
      description: "Kalkulator ilości składników do ciasta na pizzę neapolitańską, klasyczną lub rzymską.",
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
          name: "Jaką hydratację wybrać do pizzy neapolitańskiej?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Zacznij od 65%. Taka wartość daje ciasto wygodne do pracy ręcznej i jednocześnie sprzyja lekkiemu rantowi. Dopasuj ją do mąki, czasu fermentacji i własnej wprawy w formowaniu.",
          },
        },
        {
          "@type": "Question",
          name: "Jakie drożdże wybrać?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Wybierz drożdże, które masz w domu. Kalkulator dostosowuje ich ilość do drożdży świeżych lub suszonych, ale czas i temperatura fermentacji nadal wymagają dopasowania do warunków.",
          },
        },
        {
          "@type": "Question",
          name: "Czy fermentacja 18–24 godziny jest obowiązkowa?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Nie. To prosty punkt wyjścia dla fermentacji w lodówce. Dostosuj czas do temperatury w pomieszczeniu i lodówce oraz do siły użytej mąki.",
          },
        },
      ],
    }),
  }],
});

const portions = ref(4);
const doughBallWeight = ref(250);
const hydration = ref(65);
const yeastType = ref<"fresh" | "dry">("fresh");
const tooltipHovered = ref(false);
const tooltipFocused = ref(false);
const tooltipDismissed = ref(false);
const tooltipVisible = computed(() => (tooltipHovered.value || tooltipFocused.value) && !tooltipDismissed.value);

function resetTooltipDismissal() {
  if (!tooltipHovered.value && !tooltipFocused.value) {
    tooltipDismissed.value = false;
  }
}

function dismissTooltip(event: KeyboardEvent) {
  if (event.key === "Escape" && tooltipVisible.value) {
    tooltipDismissed.value = true;
  }
}

onMounted(() => document.addEventListener("keydown", dismissTooltip));
onUnmounted(() => document.removeEventListener("keydown", dismissTooltip));

type PizzaType = "neapolitan" | "classic" | "roman";
const pizzaType = ref<PizzaType>("neapolitan");
const pizzaProfiles: Record<PizzaType, { hydration: number; saltPercentage: number; oilPercentage: number }> = {
  neapolitan: { hydration: 65, saltPercentage: 3, oilPercentage: 0 },
  classic: { hydration: 60, saltPercentage: 2.5, oilPercentage: 0 },
  roman: { hydration: 58, saltPercentage: 2.5, oilPercentage: 2 },
};

const yeastPercentage = computed(() => yeastType.value === "fresh" ? 0.1 : 0.04);
const pizzaProfile = computed(() => pizzaProfiles[pizzaType.value]);
const flour = computed(() => {
  const denominator = 1 + hydration.value / 100 + pizzaProfile.value.saltPercentage / 100
    + pizzaProfile.value.oilPercentage / 100 + yeastPercentage.value / 100;
  return (portions.value * doughBallWeight.value) / denominator;
});
const water = computed(() => flour.value * hydration.value / 100);
const salt = computed(() => flour.value * pizzaProfile.value.saltPercentage / 100);
const oil = computed(() => flour.value * pizzaProfile.value.oilPercentage / 100);
const yeast = computed(() => flour.value * yeastPercentage.value / 100);

function formatWeight(value: number) {
  return value < 10 ? value.toFixed(1) : Math.round(value).toString();
}

function updatePizzaType() {
  hydration.value = pizzaProfiles[pizzaType.value].hydration;
}

function resetCalculator() {
  portions.value = 4;
  doughBallWeight.value = 250;
  pizzaType.value = "neapolitan";
  hydration.value = 65;
  yeastType.value = "fresh";
}
</script>

<template>
  <main class="min-h-screen bg-white_gray text-gray_dark">
    <header class="relative overflow-hidden bg-gradient-to-br from-gold to-gold px-6 py-16 text-center sm:py-24">
      <div class="absolute -right-20 top-0 h-72 w-72 rounded-full bg-gold/20 blur-3xl" aria-hidden="true"></div>
      <div class="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-gold/10 blur-2xl" aria-hidden="true"></div>
      <div class="relative z-10">
        <p class="text-sm font-semibold uppercase tracking-widest">Just Bread</p>
        <h1 class="mt-4 text-4xl font-semibold sm:text-5xl">{{ t("title") }}</h1>
        <p class="mx-auto mt-5 max-w-xl text-base sm:text-lg opacity-90">{{ t("subtitle") }}</p>
      </div>
    </header>

    <section class="mx-auto grid max-w-5xl gap-8 px-6 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
      <form class="group/form relative border border-gold/20 bg-white p-6 shadow-lg sm:p-8 transition-all duration-500 hover:shadow-xl hover:border-gold/40" @submit.prevent>
        <div class="absolute -top-6 -left-6 h-32 w-32 rounded-full bg-gold/5 blur-2xl group-hover/form:bg-gold/10 transition-all duration-500" aria-hidden="true"></div>
        <h2 class="relative text-2xl font-semibold bg-gradient-to-r from-gray_dark to-gray_dark/70 bg-clip-text text-transparent">{{ t("settings") }}</h2>

        <div class="mt-7 space-y-6">
          <div class="group/field relative">
            <label for="pizza-type" class="font-semibold text-gray_dark text-sm uppercase tracking-wide">{{ t("pizza_type") }}</label>
            <div class="mt-3 flex items-center gap-2">
              <select id="pizza-type" v-model="pizzaType" class="relative z-10 min-w-0 flex-1 border-2 border-gold/30 bg-white px-4 py-3 font-medium text-gray_dark hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all duration-300" @change="updatePizzaType">
                <option value="neapolitan">{{ t("neapolitan") }}</option>
                <option value="classic">{{ t("classic") }}</option>
                <option value="roman">{{ t("roman") }}</option>
              </select>
              <span
                class="relative inline-flex"
                @mouseenter="tooltipHovered = true"
                @mouseleave="tooltipHovered = false; resetTooltipDismissal()"
              >
                <button
                  type="button"
                  class="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-gold to-gold/80 font-semibold text-[#2B2118] hover:shadow-md transition-all duration-300 hover:scale-110"
                  :aria-label="t('pizza_type_info')"
                  aria-describedby="pizza-type-tooltip"
                  @focus="tooltipFocused = true"
                  @blur="tooltipFocused = false; resetTooltipDismissal()"
                >?</button>
                <span
                  v-show="tooltipVisible"
                  id="pizza-type-tooltip"
                  role="tooltip"
                  class="absolute right-0 top-full z-20 w-72 pt-3 animate-in fade-in duration-300"
                ><span class="block border-2 border-gold/40 bg-white p-4 text-sm font-medium shadow-xl rounded-lg text-gray_dark">{{ t(`pizza_type_${pizzaType}_tooltip`) }}</span></span>
              </span>
            </div>
          </div>

          <div class="grid gap-6 sm:grid-cols-2">
            <label class="group/input block">
              <span class="font-semibold text-gray_dark text-sm uppercase tracking-wide">{{ t("portions") }}</span>
              <input v-model.number="portions" class="mt-3 block w-full border-2 border-gold/30 bg-white px-4 py-3 font-medium text-gray_dark hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all duration-300" type="number" min="1" max="20" />
            </label>
            <label class="group/slider block">
              <div class="flex items-center justify-between">
                <span class="font-semibold text-gray_dark text-sm uppercase tracking-wide">{{ t("ball_weight") }}</span>
                <span class="font-semibold text-[#2B2118]">{{ doughBallWeight }} g</span>
              </div>
              <input v-model.number="doughBallWeight" class="mt-3 block w-full h-2 bg-gold/20 rounded-full accent-gold cursor-pointer" type="range" min="180" max="320" step="5" />
            </label>
          </div>

          <label class="group/slider block">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-gray_dark text-sm uppercase tracking-wide">{{ t("hydration") }}</span>
              <span class="font-semibold text-[#2B2118]">{{ hydration }}%</span>
            </div>
            <input v-model.number="hydration" class="mt-3 block w-full h-2 bg-gold/20 rounded-full accent-gold cursor-pointer" type="range" min="55" max="75" step="1" />
            <span class="mt-3 block text-sm text-gray-600 font-medium">{{ t("hydration_hint") }}</span>
          </label>

          <fieldset class="group/fieldset">
            <legend class="font-semibold text-gray_dark text-sm uppercase tracking-wide mb-3">{{ t("yeast") }}</legend>
            <div class="grid grid-cols-2 gap-3">
              <label class="cursor-pointer relative group/radio border-2 border-gold/30 p-4 text-center font-medium transition-all duration-300 hover:border-gold/60 has-[:checked]:border-gold has-[:checked]:bg-gradient-to-br has-[:checked]:from-gold/10 has-[:checked]:to-gold/5 has-[:checked]:shadow-md">
                <input v-model="yeastType" class="sr-only" type="radio" value="fresh" />
                <span class="relative">{{ t("fresh_yeast") }}</span>
              </label>
              <label class="cursor-pointer relative group/radio border-2 border-gold/30 p-4 text-center font-medium transition-all duration-300 hover:border-gold/60 has-[:checked]:border-gold has-[:checked]:bg-gradient-to-br has-[:checked]:from-gold/10 has-[:checked]:to-gold/5 has-[:checked]:shadow-md">
                <input v-model="yeastType" class="sr-only" type="radio" value="dry" />
                <span class="relative">{{ t("dry_yeast") }}</span>
              </label>
            </div>
          </fieldset>
        </div>

        <button class="relative mt-8 w-full bg-gradient-to-r from-gold to-gold/80 px-6 py-4 font-semibold text-[#2B2118] hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300" type="button" @click="resetCalculator">
          {{ t("reset") }}
        </button>
      </form>

      <section class="relative overflow-hidden rounded-lg bg-gradient-to-br from-gold/5 to-gold/10 p-6 shadow-lg sm:p-8 border border-gold/20 transition-all duration-500 hover:shadow-xl hover:border-gold/40" aria-live="polite" aria-labelledby="recipe-title">
        <div class="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl" aria-hidden="true"></div>
        <div class="relative z-10">
          <div class="flex items-baseline justify-between mb-2">
            <p class="text-xs font-semibold uppercase tracking-widest text-[#2B2118]">{{ t(pizzaType) }}</p>
            <span class="text-5xl opacity-20">🍕</span>
          </div>
          <h2 id="recipe-title" class="text-2xl font-semibold bg-gradient-to-r from-gray_dark to-gray_dark/70 bg-clip-text text-transparent">{{ t("recipe") }}</h2>
          <p class="mt-3 text-sm font-medium text-gray_dark">{{ t("recipe_for", { count: portions, weight: doughBallWeight }) }}</p>

          <dl class="mt-8 space-y-3">
            <div class="group/item p-4 bg-white/50 hover:bg-white/80 rounded-lg transition-all duration-300 hover:shadow-md">
              <div class="flex items-center justify-between">
                <dt class="font-semibold text-gray_dark">{{ t("flour") }}</dt>
                <dd class="text-2xl font-semibold text-[#2B2118]">{{ formatWeight(flour) }} g</dd>
              </div>
            </div>
            <div class="group/item p-4 bg-white/50 hover:bg-white/80 rounded-lg transition-all duration-300 hover:shadow-md">
              <div class="flex items-center justify-between">
                <dt class="font-semibold text-gray_dark">{{ t("water") }}</dt>
                <dd class="text-2xl font-semibold text-[#2B2118]">{{ formatWeight(water) }} g</dd>
              </div>
            </div>
            <div class="group/item p-4 bg-white/50 hover:bg-white/80 rounded-lg transition-all duration-300 hover:shadow-md">
              <div class="flex items-center justify-between">
                <dt class="font-semibold text-gray_dark">{{ t("salt") }}</dt>
                <dd class="text-2xl font-semibold text-[#2B2118]">{{ formatWeight(salt) }} g</dd>
              </div>
            </div>
            <div v-if="pizzaProfile.oilPercentage > 0" class="group/item p-4 bg-white/50 hover:bg-white/80 rounded-lg transition-all duration-300 hover:shadow-md">
              <div class="flex items-center justify-between">
                <dt class="font-semibold text-gray_dark">{{ t("olive_oil") }}</dt>
                <dd class="text-2xl font-semibold text-[#2B2118]">{{ formatWeight(oil) }} g</dd>
              </div>
            </div>
            <div class="group/item p-4 bg-white/50 hover:bg-white/80 rounded-lg transition-all duration-300 hover:shadow-md">
              <div class="flex items-center justify-between">
                <dt class="font-semibold text-gray_dark">{{ t("yeast_amount", { type: t(yeastType === 'fresh' ? 'fresh_yeast' : 'dry_yeast') }) }}</dt>
                <dd class="text-2xl font-semibold text-[#2B2118]">{{ formatWeight(yeast) }} g</dd>
              </div>
            </div>
          </dl>

          <aside class="mt-8 p-4 border-l-4 border-gold bg-gold/5 rounded-r-lg">
            <h3 class="font-semibold text-gray_dark">{{ t("tip_title") }}</h3>
            <p class="mt-2 text-sm text-gray_dark leading-relaxed">{{ t("tip") }}</p>
          </aside>
        </div>
      </section>
    </section>

    <article class="mx-auto max-w-3xl space-y-14 px-6 pb-12 sm:pb-16">
      <section aria-labelledby="how-it-works-heading" class="group/article p-6 sm:p-8 bg-gradient-to-br from-white to-gray/30 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 id="how-it-works-heading" class="text-2xl font-semibold bg-gradient-to-r from-gold to-gold/60 bg-clip-text text-transparent">{{ t("how_it_works_title") }}</h2>
        <p class="mt-4 text-gray_dark leading-relaxed">{{ t("how_it_works_text") }}</p>
        <p class="mt-4 text-gray_dark leading-relaxed">{{ t("method_text") }}</p>
      </section>

      <section aria-labelledby="starting-point-heading" class="group/article p-6 sm:p-8 bg-gradient-to-br from-white to-gray/30 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 id="starting-point-heading" class="text-2xl font-semibold bg-gradient-to-r from-gold to-gold/60 bg-clip-text text-transparent">{{ t("starting_point_title") }}</h2>
        <p class="mt-4 text-gray_dark leading-relaxed">{{ t("starting_point_text") }}</p>
      </section>

      <section aria-labelledby="pizza-faq-heading" class="group/article p-6 sm:p-8 bg-gradient-to-br from-white to-gray/30 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 id="pizza-faq-heading" class="text-2xl font-semibold bg-gradient-to-r from-gold to-gold/60 bg-clip-text text-transparent">{{ t("faq_title") }}</h2>
        <div class="mt-5 divide-y divide-gold/20">
          <section v-for="item in ['hydration', 'yeast', 'fermentation']" :key="item" class="py-5 group/faq hover:bg-gold/5 px-2 rounded transition-colors duration-300">
            <h3 class="font-semibold text-gray_dark">{{ t(`faq_${item}_question`) }}</h3>
            <p class="mt-2 text-gray_dark leading-relaxed">{{ t(`faq_${item}_answer`) }}</p>
          </section>
        </div>
      </section>

      <aside class="relative overflow-hidden p-6 sm:p-8 border-l-4 border-gold bg-gradient-to-br from-gold/10 to-gold/5 rounded-r-lg shadow-lg hover:shadow-xl transition-all duration-500">
        <div class="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-gold/20 blur-2xl" aria-hidden="true"></div>
        <div class="relative z-10">
          <h2 class="text-xl font-semibold text-gray_dark">{{ t("hydration_guide_title") }}</h2>
          <p class="mt-3 text-gray_dark leading-relaxed">{{ t("hydration_guide_text") }}</p>
          <router-link class="mt-4 inline-block px-4 py-2 bg-gradient-to-r from-gold to-gold/80 text-[#2B2118] font-semibold rounded hover:shadow-md hover:scale-105 transition-all duration-300" to="/hydration-guide">{{ t("hydration_guide_link") }}</router-link>
        </div>
      </aside>
    </article>
    <NavigationBar />
  </main>
</template>

<i18n lang="yaml">
en:
  title: Pizza dough calculator
  subtitle: Calculate ingredients for Neapolitan, classic, or Roman pizza dough.
  settings: Dough settings
  pizza_type: Pizza style
  pizza_type_info: Learn about the differences between pizza styles
  pizza_type_neapolitan_tooltip: Neapolitan dough is soft and airy, with a pronounced crust. It suits a very hot oven and a short bake.
  pizza_type_classic_tooltip: Classic round pizza has a more even, less airy base than Neapolitan. This balanced dough is a good all-purpose starting point.
  pizza_type_roman_tooltip: Roman tonda is rolled or stretched very thin for a crisp, cracker-like base. This profile includes olive oil; it is different from thicker Roman al taglio.
  portions: Number of pizzas
  ball_weight: Dough ball weight
  hydration: Hydration
  hydration_hint: 65% is a balanced starting point for hand stretching.
  yeast: Yeast type
  fresh_yeast: Fresh yeast
  dry_yeast: Dry yeast
  reset: Reset settings
  neapolitan: Neapolitan pizza
  classic: Classic pizza
  roman: Roman tonda
  recipe: Your ingredients
  recipe_for: "Makes {count} dough balls, {weight} g each"
  flour: Type 00 flour
  water: Water
  salt: Salt
  olive_oil: Olive oil
  yeast_amount: "{type}"
  tip_title: A simple fermentation schedule
  tip: Let the dough rest at room temperature for 2 hours, then refrigerate it for 18–24 hours. Take it out 1–2 hours before baking.
  how_it_works_title: How the calculator works
  how_it_works_text: Choose a pizza style, then enter the number and weight of dough balls and select hydration and yeast type. The calculator uses the total dough weight to calculate each ingredient.
  method_text: Hydration and salt percentages depend on the selected style. Roman tonda also includes 2% olive oil. Fresh yeast is set to 0.1% of flour weight; dry yeast is set to 0.04%.
  starting_point_title: A practical starting point for pizza dough
  starting_point_text: 65% hydration is a balanced place to start when stretching dough by hand. If your flour and technique can handle wetter dough, increase hydration gradually by 1–2 percentage points.
  faq_title: Pizza dough calculator FAQ
  faq_hydration_question: What hydration should I use for Neapolitan-style pizza?
  faq_hydration_answer: Start at 65%. This produces dough that is manageable by hand while still giving a light crust. Adapt the value to your flour, fermentation, and shaping experience.
  faq_yeast_question: Which yeast should I choose?
  faq_yeast_answer: Select the yeast you have at home. The calculator adjusts its amount for fresh or dry yeast, but fermentation time and temperature still need to match your conditions.
  faq_fermentation_question: Is the 18–24 hour schedule mandatory?
  faq_fermentation_answer: No. It is a simple cold-fermentation starting point. Adjust it for room temperature, refrigerator temperature, and the strength of your flour.
  hydration_guide_title: Learn about dough hydration
  hydration_guide_text: Understand how the water-to-flour ratio changes dough consistency and choose a value suited to your bake.
  hydration_guide_link: Read the hydration guide
pl:
  title: Kalkulator ciasta na pizzę
  subtitle: Oblicz składniki ciasta na pizzę neapolitańską, klasyczną lub rzymską.
  settings: Ustawienia ciasta
  pizza_type: Rodzaj pizzy
  pizza_type_info: Poznaj różnice między rodzajami pizzy
  pizza_type_neapolitan_tooltip: Ciasto neapolitańskie jest miękkie i puszyste, z wyraźnym rantem. Nadaje się do bardzo gorącego pieca i krótkiego wypieku.
  pizza_type_classic_tooltip: Klasyczna pizza okrągła ma bardziej równy, mniej puszysty spód niż neapolitańska. To zrównoważone ciasto do codziennego wypieku.
  pizza_type_roman_tooltip: Rzymska tonda jest rozciągana lub wałkowana bardzo cienko, aby spód był chrupiący. Ten profil zawiera oliwę i różni się od grubszej rzymskiej al taglio.
  portions: Liczba pizz
  ball_weight: Masa porcji ciasta
  hydration: Hydratacja
  hydration_hint: 65% to dobry punkt wyjścia do ręcznego rozciągania ciasta.
  yeast: Rodzaj drożdży
  fresh_yeast: Drożdże świeże
  dry_yeast: Drożdże suszone
  reset: Przywróć ustawienia
  neapolitan: Pizza neapolitańska
  classic: Pizza klasyczna
  roman: Pizza rzymska tonda
  recipe: Twoje składniki
  recipe_for: "Liczba porcji: {count} × {weight} g"
  flour: Mąka typu 00
  water: Woda
  salt: Sól
  olive_oil: Oliwa z oliwek
  yeast_amount: "{type}"
  tip_title: Prosty plan fermentacji
  tip: Zostaw ciasto na 2 godziny w temperaturze pokojowej, a następnie włóż je do lodówki na 18–24 godziny. Wyjmij je 1–2 godziny przed pieczeniem.
  how_it_works_title: Jak działa kalkulator ciasta na pizzę?
  how_it_works_text: Wybierz rodzaj pizzy, podaj liczbę i masę kulek ciasta, a następnie ustaw hydratację i rodzaj drożdży. Kalkulator wykorzystuje całkowitą masę ciasta do obliczenia ilości każdego składnika.
  method_text: Procent hydratacji i soli zależy od wybranego rodzaju pizzy. Ciasto rzymskie tonda zawiera dodatkowo 2% oliwy. Ilość świeżych drożdży wynosi 0,1% masy mąki, a suszonych 0,04%.
  starting_point_title: Od czego zacząć przy cieście na pizzę?
  starting_point_text: Hydratacja 65% to zrównoważony punkt wyjścia do ręcznego rozciągania ciasta. Jeśli mąka i technika pozwalają na bardziej wilgotne ciasto, zwiększaj hydratację stopniowo, o 1–2 punkty procentowe.
  faq_title: Pytania o kalkulator ciasta na pizzę
  faq_hydration_question: Jaką hydratację wybrać do pizzy neapolitańskiej?
  faq_hydration_answer: Zacznij od 65%. Taka wartość daje ciasto wygodne do pracy ręcznej i jednocześnie sprzyja lekkiemu rantowi. Dopasuj ją do mąki, czasu fermentacji i własnej wprawy w formowaniu.
  faq_yeast_question: Jakie drożdże wybrać?
  faq_yeast_answer: Wybierz drożdże, które masz w domu. Kalkulator dostosowuje ich ilość do drożdży świeżych lub suszonych, ale czas i temperatura fermentacji nadal wymagają dopasowania do warunków.
  faq_fermentation_question: Czy fermentacja 18–24 godziny jest obowiązkowa?
  faq_fermentation_answer: Nie. To prosty punkt wyjścia dla fermentacji w lodówce. Dostosuj czas do temperatury w pomieszczeniu i lodówce oraz do siły użytej mąki.
  hydration_guide_title: Dowiedz się więcej o hydratacji ciasta
  hydration_guide_text: Poznaj wpływ proporcji wody do mąki na konsystencję ciasta i dobierz wartość odpowiednią do wypieku.
  hydration_guide_link: Przeczytaj poradnik o hydratacji
</i18n>