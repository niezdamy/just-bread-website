<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useHead } from "@unhead/vue";
import { useI18n } from "vue-i18n";
import NavigationBar from "../components/NavigationBar.vue";
import { useLocale, useLocalePath, useSeo } from "../composables/useSeo";
import { canonicalUrl } from "../seo";
import focacciaImage from "../assets/hydration-focaccia.jpeg";
import yeastBreadImage from "../assets/hydration-yeast-bread.jpeg";
import yeastRollImage from "../assets/hydration-yeast-roll.jpeg";
import sourdoughBreadImage from "../assets/home_9.png";
import pizzaImage from "../assets/home_10.png";

type BakeKey = "rolls" | "pizza" | "yeast_bread" | "sourdough_bread" | "focaccia";

type BakeImage = {
  src: string;
  alt: string;
  source?: {
    label: string;
    url: string;
  };
};

const { t } = useI18n({ inheritLocale: true });
const locale = useLocale();
const lp = useLocalePath();

const bakes: { key: BakeKey; src: string; range: string; source?: { author: string; url: string } }[] = [
  {
    key: "rolls",
    src: yeastRollImage,
    range: "55-65%",
    source: { author: "Cats Coming", url: "https://www.pexels.com/photo/a-close-up-of-sliced-ciabatta-7568493/" },
  },
  { key: "pizza", src: pizzaImage, range: "60-70%" },
  {
    key: "yeast_bread",
    src: yeastBreadImage,
    range: "65-75%",
    source: { author: "eat kubba", url: "https://www.pexels.com/photo/a-sliced-bread-11842164/" },
  },
  { key: "sourdough_bread", src: sourdoughBreadImage, range: "70-80%" },
  {
    key: "focaccia",
    src: focacciaImage,
    range: "75-90%",
    source: { author: "Natalia Olivera", url: "https://www.pexels.com/photo/delicious-herb-and-onion-focaccia-bread-slice-30666820/" },
  },
];

const rows = computed(() =>
  bakes.map((bake) => ({
    key: bake.key,
    range: bake.range,
    name: t(`bake_${bake.key}_name`),
    note: t(`bake_${bake.key}_note`),
    image: {
      src: bake.src,
      alt: t(`bake_${bake.key}_alt`),
      source: bake.source && { label: t("photo_credit", { author: bake.source.author }), url: bake.source.url },
    } satisfies BakeImage,
  })),
);

const selectedImage = ref<BakeImage | null>(null);

function closeImageOnEscape(event: KeyboardEvent) {
  if (event.key === "Escape") {
    selectedImage.value = null;
  }
}

onMounted(() => {
  window.addEventListener("keydown", closeImageOnEscape);
});

onUnmounted(() => {
  window.removeEventListener("keydown", closeImageOnEscape);
});

useSeo(() => ({
  path: "/hydration-guide",
  title: `${t("meta_title")} | Just Bread`,
  description: t("meta_description"),
  image: focacciaImage,
  type: "article",
}));

useHead(() => ({
  script: [{
    key: "hydration-guide-jsonld",
    type: "application/ld+json",
    innerHTML: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: t("meta_title"),
      description: t("meta_description"),
      inLanguage: locale.value,
      mainEntityOfPage: canonicalUrl(lp("/hydration-guide")),
      publisher: {
        "@type": "Organization",
        name: "Just Bread",
        url: canonicalUrl("/"),
      },
    }),
  }],
}));
</script>

<template>
  <main class="min-h-screen bg-whtite_gray text-gray_dark">
    <header class="relative overflow-hidden bg-gold px-6 py-16 text-center text-[#2B2118] sm:py-24">
      <div class="relative z-10">
        <p class="text-sm font-semibold uppercase tracking-widest">Just Bread</p>
        <h1 class="mx-auto mt-4 max-w-3xl text-4xl font-semibold sm:text-5xl">{{ t("title") }}</h1>
        <p class="mx-auto mt-5 max-w-2xl text-base sm:text-lg">{{ t("lead") }}</p>
      </div>
    </header>

    <article class="mx-auto max-w-3xl space-y-14 px-6 py-12 sm:py-16">
      <section class="group/article p-6 sm:p-8 bg-white border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 class="text-2xl font-semibold text-gray_dark">{{ t("what_title") }}</h2>
        <p class="mt-4 leading-relaxed text-gray_dark">{{ t("what_text_1") }}</p>
        <p class="mt-4 leading-relaxed text-gray_dark">{{ t("what_text_2") }}</p>
      </section>

      <section class="group/article p-6 sm:p-8 bg-white border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 class="text-2xl font-semibold text-gray_dark">{{ t("calculate_title") }}</h2>
        <p class="mt-4 leading-relaxed text-gray_dark">{{ t("calculate_text_1") }}</p>
        <p class="mt-6 p-4 bg-gold/5 border-l-4 border-gold rounded-r-lg font-semibold text-gray_dark">{{ t("formula") }}</p>
        <p class="mt-4 leading-relaxed text-gray_dark">{{ t("calculate_text_2") }}</p>
      </section>

      <section class="group/article">
        <h2 class="text-2xl font-semibold text-gray_dark">{{ t("table_title") }}</h2>
        <div class="mt-6">
          <div class="overflow-x-auto border border-gold/20 rounded-lg shadow-lg hover:shadow-xl transition-all duration-500 hover:border-gold/40">
            <table class="w-full border-collapse text-left">
              <thead class="bg-gold/10 border-b border-gold/20">
                <tr>
                  <th class="py-4 px-5 font-semibold text-gray_dark uppercase tracking-wide text-sm">{{ t("column_photo") }}</th>
                  <th class="py-4 px-5 font-semibold text-gray_dark uppercase tracking-wide text-sm">{{ t("column_bake") }}</th>
                  <th class="py-4 px-5 font-semibold text-gray_dark uppercase tracking-wide text-sm">{{ t("column_range") }}</th>
                  <th class="py-4 px-5 font-semibold text-gray_dark uppercase tracking-wide text-sm">{{ t("column_notes") }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gold/10">
                <tr v-for="row in rows" :key="row.key" class="hover:bg-gold/5 transition-colors duration-300">
                  <td class="py-4 px-5">
                    <button class="block rounded-lg focus:outline-none focus:ring-2 focus:ring-gold hover:shadow-md transition-all duration-300" type="button" :aria-label="t('enlarge_photo', { alt: row.image.alt })" @click="selectedImage = row.image">
                      <img class="h-16 w-20 rounded-lg object-cover hover:scale-110 transition-transform duration-300" :src="row.image.src" :alt="row.image.alt" width="80" height="64" loading="lazy" />
                    </button>
                  </td>
                  <td class="py-4 px-5 font-semibold text-gray_dark">{{ row.name }}</td><td class="py-4 px-5 font-semibold text-gray_dark">{{ row.range }}</td><td class="py-4 px-5 text-gray_dark">{{ row.note }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="group/article p-6 sm:p-8 bg-white border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 class="text-2xl font-semibold text-gray_dark">{{ t("start_title") }}</h2>
        <p class="mt-4 leading-relaxed text-gray_dark">{{ t("start_text") }}</p>
      </section>

      <aside class="relative overflow-hidden p-6 sm:p-8 bg-gold/5 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <div class="relative z-10">
          <div class="flex items-center justify-between mb-2">
            <h2 class="text-xl font-semibold text-gray_dark">{{ t("calculator_title") }}</h2>
          </div>
          <p class="mt-2 leading-relaxed text-gray_dark">{{ t("calculator_text") }}</p>
          <router-link class="mt-4 inline-block rounded bg-gold px-4 py-2 font-semibold text-[#2B2118] transition-all duration-300 hover:scale-105 hover:shadow-md" :to="lp('/hydration-calculator')">{{ t("calculator_link") }}</router-link>
        </div>
      </aside>
    </article>
    <div
      v-if="selectedImage"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      :aria-label="t('preview_label')"
      @click.self="selectedImage = null"
    >
      <div class="relative max-h-full max-w-4xl">
        <button class="absolute right-2 top-2 z-10 rounded-full bg-white px-3 py-1 font-semibold text-gray_dark focus:outline-none focus:ring-2 focus:ring-gold" type="button" :aria-label="t('close_preview_label')" @click="selectedImage = null">{{ t("close") }}</button>
        <img class="max-h-[85vh] max-w-full rounded-lg object-contain" :src="selectedImage.src" :alt="selectedImage.alt" />
        <p v-if="selectedImage.source" class="mt-2 text-center text-sm text-white">
          <a class="underline" :href="selectedImage.source.url" target="_blank" rel="noreferrer">{{ selectedImage.source.label }}</a>
        </p>
      </div>
    </div>
    <NavigationBar />
  </main>
</template>

<i18n lang="yaml">
en:
  meta_title: Dough hydration – what it is and how to choose it
  meta_description: Learn what dough hydration is, how to calculate it, and which values work for bread, pizza, focaccia and sourdough bakes.
  title: Dough hydration – what is it?
  lead: A simple number that helps you predict how your dough will feel and how much water your bake needs.
  what_title: What is dough hydration?
  what_text_1: Hydration tells you how much water there is for every 100 g of flour. A 70% hydration dough contains 70 g of water for each 100 g of flour. It is a baker's percentage – flour is always 100%, and water is measured against its weight.
  what_text_2: With 500 g of flour and 70% hydration you need 350 g of water. A higher value usually gives a softer, more open crumb, but the dough gets slacker and needs better folding and shaping technique.
  calculate_title: How do you calculate hydration?
  calculate_text_1: Divide the total weight of water by the total weight of flour, then multiply the result by 100. Include the flour and water in your sourdough starter in both numbers.
  formula: hydration = (total water / total flour) x 100%
  calculate_text_2: For example, 100 g of starter at 100% hydration holds 50 g of flour and 50 g of water. Add these amounts to the rest of the recipe to get the correct result.
  table_title: Typical hydration for popular bakes
  column_photo: Photo
  column_bake: Bake
  column_range: Typical range
  column_notes: What to expect
  bake_rolls_name: Rolls and simple yeast dough
  bake_rolls_note: Stable and easy to knead and shape.
  bake_rolls_alt: A sliced yeast roll showing its crumb
  bake_pizza_name: Pizza
  bake_pizza_note: Elastic dough that is easy to stretch.
  bake_pizza_alt: Pizza with tomatoes and basil
  bake_yeast_bread_name: Yeast bread
  bake_yeast_bread_note: A good starting point for everyday bread.
  bake_yeast_bread_alt: A sliced yeast bread showing its crumb
  bake_sourdough_bread_name: Sourdough bread
  bake_sourdough_bread_note: A more open crumb; the dough needs folding.
  bake_sourdough_bread_alt: Slices of sourdough bread showing the crumb
  bake_focaccia_name: Focaccia and ciabatta
  bake_focaccia_note: Very wet dough with large air bubbles.
  bake_focaccia_alt: A sliced focaccia with an airy, open crumb
  photo_credit: "Pexels, photo: {author}"
  enlarge_photo: "Enlarge photo: {alt}"
  start_title: Where to start?
  start_text: If you are just starting out, choose 65% hydration for yeast bakes or 70% for sourdough bread. Change it in small steps of 2–3 percentage points. The type and freshness of your flour and how you handle the dough affect how much water it actually absorbs.
  calculator_title: Work out your ingredients
  calculator_text: The hydration calculator accounts for the water and flour in your starter, then gives you the exact amounts to add.
  calculator_link: Open the hydration calculator
  preview_label: Enlarged photo of the bake
  close_preview_label: Close the enlarged photo
  close: Close
pl:
  meta_title: Hydratacja ciasta – co to jest i jak ją dobrać?
  meta_description: Dowiedz się, czym jest hydratacja ciasta, jak ją obliczyć i jakie wartości sprawdzają się w chlebie, pizzy, focacci i wypiekach na zakwasie.
  title: Hydratacja ciasta – co to jest?
  lead: Prosty wskaźnik, który pomaga przewidzieć konsystencję ciasta i dobrać ilość wody do wypieku.
  what_title: Czym jest hydratacja ciasta?
  what_text_1: "Hydratacja określa, ile wody przypada na 100 g mąki. Ciasto o hydratacji 70% zawiera 70 g wody na każde 100 g mąki. To procent piekarski: mąka zawsze stanowi 100%, a woda jest liczona względem jej masy."
  what_text_2: Przy 500 g mąki i hydratacji 70% potrzebujesz 350 g wody. Wyższa wartość zwykle daje bardziej miękki, otwarty miękisz, ale ciasto staje się luźniejsze i wymaga lepszej techniki składania oraz formowania.
  calculate_title: Jak obliczyć hydratację?
  calculate_text_1: Podziel masę całej wody przez masę całej mąki, a następnie pomnóż wynik przez 100. Do obu wartości wlicz składniki znajdujące się w zakwasie.
  formula: hydratacja = (cała woda / cała mąka) x 100%
  calculate_text_2: Przykładowo, 100 g zakwasu o hydratacji 100% zawiera 50 g mąki i 50 g wody. Te ilości należy doliczyć do całej receptury, aby końcowy wynik był poprawny.
  table_title: Najpopularniejsze hydratacje wypieków
  column_photo: Zdjęcie
  column_bake: Wypiek
  column_range: Typowy zakres
  column_notes: Charakterystyka
  bake_rolls_name: Bułki i proste ciasto drożdżowe
  bake_rolls_note: Stabilne, łatwe do wyrabiania i formowania.
  bake_rolls_alt: Przekrojona bułka drożdżowa z widocznym miękiszem
  bake_pizza_name: Pizza
  bake_pizza_note: Elastyczne ciasto, wygodne do rozciągania.
  bake_pizza_alt: Pizza z pomidorami i bazylią
  bake_yeast_bread_name: Chleb drożdżowy
  bake_yeast_bread_note: Dobry punkt wyjścia do codziennego chleba.
  bake_yeast_bread_alt: Przekrojony chleb drożdżowy z widocznym miękiszem
  bake_sourdough_bread_name: Chleb na zakwasie
  bake_sourdough_bread_note: Bardziej otwarty miękisz; wymaga składania ciasta.
  bake_sourdough_bread_alt: Kromki chleba na zakwasie z widocznym miękiszem
  bake_focaccia_name: Focaccia i ciabatta
  bake_focaccia_note: Bardzo wilgotne ciasto z dużymi pęcherzami powietrza.
  bake_focaccia_alt: Przekrojona focaccia z widocznym, porowatym miękiszem
  photo_credit: "Pexels, zdjęcie: {author}"
  enlarge_photo: "Powiększ zdjęcie: {alt}"
  start_title: Od czego zacząć?
  start_text: Jeśli dopiero zaczynasz, wybierz hydratację 65% dla wypieków drożdżowych albo 70% dla chleba na zakwasie. Zmieniaj ją małymi krokami, po 2–3 punkty procentowe. Rodzaj i świeżość mąki oraz sposób prowadzenia ciasta wpływają na to, ile wody rzeczywiście wchłonie.
  calculator_title: Oblicz składniki
  calculator_text: Kalkulator hydratacji uwzględnia wodę i mąkę zawarte w zakwasie, a następnie podaje dokładne ilości składników do dodania.
  calculator_link: Przejdź do kalkulatora hydratacji
  preview_label: Powiększone zdjęcie wypieku
  close_preview_label: Zamknij powiększone zdjęcie
  close: Zamknij
</i18n>
