<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useHead } from "@unhead/vue";
import NavigationBar from "../components/NavigationBar.vue";
import { canonicalUrl } from "../seo";
import focacciaImage from "../assets/hydration-focaccia.jpeg";
import yeastBreadImage from "../assets/hydration-yeast-bread.jpeg";
import yeastRollImage from "../assets/hydration-yeast-roll.jpeg";
import sourdoughBreadImage from "../assets/home_9.png";
import pizzaImage from "../assets/home_10.png";

type BakeImage = {
  src: string;
  alt: string;
  source?: {
    label: string;
    url: string;
  };
};

const yeastRolls = {
  src: yeastRollImage,
  alt: "Przekrojona bułka drożdżowa z widocznym miękiszem",
  source: {
    label: "Pexels, zdjęcie: Cats Coming",
    url: "https://www.pexels.com/photo/a-close-up-of-sliced-ciabatta-7568493/",
  },
} satisfies BakeImage;

const pizza = {
  src: pizzaImage,
  alt: "Pizza z pomidorami i bazylią",
} satisfies BakeImage;

const yeastBread = {
  src: yeastBreadImage,
  alt: "Przekrojony chleb drożdżowy z widocznym miękiszem",
  source: {
    label: "Pexels, zdjęcie: eat kubba",
    url: "https://www.pexels.com/photo/a-sliced-bread-11842164/",
  },
} satisfies BakeImage;

const sourdoughBread = {
  src: sourdoughBreadImage,
  alt: "Kromki chleba na zakwasie z widocznym miękiszem",
} satisfies BakeImage;

const focaccia = {
  src: focacciaImage,
  alt: "Przekrojona focaccia z widocznym, porowatym miękiszem",
  source: {
    label: "Pexels, zdjęcie: Natalia Olivera",
    url: "https://www.pexels.com/photo/delicious-herb-and-onion-focaccia-bread-slice-30666820/",
  },
} satisfies BakeImage;

const selectedImage = ref<BakeImage | null>(null);
const pageUrl = canonicalUrl("/hydration-guide");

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

useHead({
  title: "Hydratacja ciasta – co to jest i jak ją dobrać? | Just Bread",
  meta: [
    { name: "description", content: "Dowiedz się, czym jest hydratacja ciasta, jak ją obliczyć i jakie wartości sprawdzają się w chlebie, pizzy, focacci i wypiekach na zakwasie." },
    { property: "og:title", content: "Hydratacja ciasta – co to jest i jak ją dobrać? | Just Bread" },
    { property: "og:description", content: "Prosty przewodnik po hydratacji ciasta do chleba, pizzy, focacci i wypieków na zakwasie." },
    { property: "og:type", content: "article" },
    { property: "og:url", content: pageUrl },
    { name: "twitter:card", content: "summary" },
  ],
  link: [{ rel: "canonical", href: pageUrl }],
  script: [{
    type: "application/ld+json",
    innerHTML: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Hydratacja ciasta – co to jest i jak ją dobrać?",
      description: "Przewodnik po obliczaniu i dobieraniu hydratacji ciasta.",
      inLanguage: "pl",
      mainEntityOfPage: pageUrl,
      publisher: {
        "@type": "Organization",
        name: "Just Bread",
        url: canonicalUrl("/"),
      },
    }),
  }],
});
</script>

<template>
  <main class="min-h-screen bg-whtite_gray text-gray_dark">
    <header class="relative overflow-hidden bg-gradient-to-br from-gold to-gold px-6 py-16 text-center text-[#2B2118] sm:py-24">
      <div class="absolute -right-20 top-0 h-72 w-72 rounded-full bg-gold/20 blur-3xl" aria-hidden="true"></div>
      <div class="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-gold/10 blur-2xl" aria-hidden="true"></div>
      <div class="relative z-10">
        <p class="text-sm font-semibold uppercase tracking-widest">Just Bread</p>
        <h1 class="mx-auto mt-4 max-w-3xl text-4xl font-semibold sm:text-5xl">Hydratacja ciasta – co to jest?</h1>
        <p class="mx-auto mt-5 max-w-2xl text-base sm:text-lg">Prosty wskaźnik, który pomaga przewidzieć konsystencję ciasta i dobrać ilość wody do wypieku.</p>
      </div>
    </header>

    <article class="mx-auto max-w-3xl space-y-14 px-6 py-12 sm:py-16">
      <section class="group/article p-6 sm:p-8 bg-gradient-to-br from-white to-gray/30 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 class="text-2xl font-semibold text-gray_dark">Czym jest hydratacja ciasta?</h2>
        <p class="mt-4 leading-relaxed text-gray_dark">Hydratacja określa, ile wody przypada na 100 g mąki. Ciasto o hydratacji 70% zawiera 70 g wody na każde 100 g mąki. To procent piekarski: mąka zawsze stanowi 100%, a woda jest liczona względem jej masy.</p>
        <p class="mt-4 leading-relaxed text-gray_dark">Przy 500 g mąki i hydratacji 70% potrzebujesz 350 g wody. Wyższa wartość zwykle daje bardziej miękki, otwarty miękisz, ale ciasto staje się luźniejsze i wymaga lepszej techniki składania oraz formowania.</p>
      </section>

      <section class="group/article p-6 sm:p-8 bg-gradient-to-br from-white to-gray/30 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 class="text-2xl font-semibold text-gray_dark">Jak obliczyć hydratację?</h2>
        <p class="mt-4 leading-relaxed text-gray_dark">Podziel masę całej wody przez masę całej mąki, a następnie pomnóż wynik przez 100. Do obu wartości wlicz składniki znajdujące się w zakwasie.</p>
        <p class="mt-6 p-4 bg-gold/5 border-l-4 border-gold rounded-r-lg font-semibold text-gray_dark">hydratacja = (cała woda / cała mąka) x 100%</p>
        <p class="mt-4 leading-relaxed text-gray_dark">Przykładowo, 100 g zakwasu o hydratacji 100% zawiera 50 g mąki i 50 g wody. Te ilości należy doliczyć do całej receptury, aby końcowy wynik był poprawny.</p>
      </section>

      <section class="group/article">
        <h2 class="text-2xl font-semibold text-gray_dark">Najpopularniejsze hydratacje wypieków</h2>
        <div class="mt-6">
          <div class="overflow-x-auto border border-gold/20 rounded-lg shadow-lg hover:shadow-xl transition-all duration-500 hover:border-gold/40">
            <table class="w-full border-collapse text-left">
              <thead class="bg-gradient-to-r from-gold/10 to-gold/5 border-b border-gold/20">
                <tr>
                  <th class="py-4 px-5 font-semibold text-gray_dark uppercase tracking-wide text-sm">Zdjęcie</th>
                  <th class="py-4 px-5 font-semibold text-gray_dark uppercase tracking-wide text-sm">Wypiek</th>
                  <th class="py-4 px-5 font-semibold text-gray_dark uppercase tracking-wide text-sm">Typowy zakres</th>
                  <th class="py-4 px-5 font-semibold text-gray_dark uppercase tracking-wide text-sm">Charakterystyka</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gold/10">
                <tr class="hover:bg-gold/5 transition-colors duration-300">
                  <td class="py-4 px-5">
                    <button class="block rounded-lg focus:outline-none focus:ring-2 focus:ring-gold hover:shadow-md transition-all duration-300" type="button" :aria-label="`Powiększ zdjęcie: ${yeastRolls.alt}`" @click="selectedImage = yeastRolls">
                      <img class="h-16 w-20 rounded-lg object-cover hover:scale-110 transition-transform duration-300" :src="yeastRolls.src" :alt="yeastRolls.alt" width="80" height="64" loading="lazy" />
                    </button>
                  </td>
                  <td class="py-4 px-5 font-semibold text-gray_dark">Bułki i proste ciasto drożdżowe</td><td class="py-4 px-5 font-semibold text-gray_dark">55-65%</td><td class="py-4 px-5 text-gray_dark">Stabilne, łatwe do wyrabiania i formowania.</td>
                </tr>
                <tr class="hover:bg-gold/5 transition-colors duration-300">
                  <td class="py-4 px-5">
                    <button class="block rounded-lg focus:outline-none focus:ring-2 focus:ring-gold hover:shadow-md transition-all duration-300" type="button" :aria-label="`Powiększ zdjęcie: ${pizza.alt}`" @click="selectedImage = pizza">
                      <img class="h-16 w-20 rounded-lg object-cover hover:scale-110 transition-transform duration-300" :src="pizza.src" :alt="pizza.alt" width="80" height="64" loading="lazy" />
                    </button>
                  </td>
                  <td class="py-4 px-5 font-semibold text-gray_dark">Pizza</td><td class="py-4 px-5 font-semibold text-gray_dark">60-70%</td><td class="py-4 px-5 text-gray_dark">Elastyczne ciasto, wygodne do rozciągania.</td>
                </tr>
                <tr class="hover:bg-gold/5 transition-colors duration-300">
                  <td class="py-4 px-5">
                    <button class="block rounded-lg focus:outline-none focus:ring-2 focus:ring-gold hover:shadow-md transition-all duration-300" type="button" :aria-label="`Powiększ zdjęcie: ${yeastBread.alt}`" @click="selectedImage = yeastBread">
                      <img class="h-16 w-20 rounded-lg object-cover hover:scale-110 transition-transform duration-300" :src="yeastBread.src" :alt="yeastBread.alt" width="80" height="64" loading="lazy" />
                    </button>
                  </td>
                  <td class="py-4 px-5 font-semibold text-gray_dark">Chleb drożdżowy</td><td class="py-4 px-5 font-semibold text-gray_dark">65-75%</td><td class="py-4 px-5 text-gray_dark">Dobry punkt wyjścia do codziennego chleba.</td>
                </tr>
                <tr class="hover:bg-gold/5 transition-colors duration-300">
                  <td class="py-4 px-5">
                    <button class="block rounded-lg focus:outline-none focus:ring-2 focus:ring-gold hover:shadow-md transition-all duration-300" type="button" :aria-label="`Powiększ zdjęcie: ${sourdoughBread.alt}`" @click="selectedImage = sourdoughBread">
                      <img class="h-16 w-20 rounded-lg object-cover hover:scale-110 transition-transform duration-300" :src="sourdoughBread.src" :alt="sourdoughBread.alt" width="80" height="64" loading="lazy" />
                    </button>
                  </td>
                  <td class="py-4 px-5 font-semibold text-gray_dark">Chleb na zakwasie</td><td class="py-4 px-5 font-semibold text-gray_dark">70-80%</td><td class="py-4 px-5 text-gray_dark">Bardziej otwarty miękisz; wymaga składania ciasta.</td>
                </tr>
                <tr class="hover:bg-gold/5 transition-colors duration-300">
                  <td class="py-4 px-5">
                    <button class="block rounded-lg focus:outline-none focus:ring-2 focus:ring-gold hover:shadow-md transition-all duration-300" type="button" :aria-label="`Powiększ zdjęcie: ${focaccia.alt}`" @click="selectedImage = focaccia">
                      <img class="h-16 w-20 rounded-lg object-cover hover:scale-110 transition-transform duration-300" :src="focaccia.src" :alt="focaccia.alt" width="80" height="64" loading="lazy" />
                    </button>
                  </td>
                  <td class="py-4 px-5 font-semibold text-gray_dark">Focaccia i ciabatta</td><td class="py-4 px-5 font-semibold text-gray_dark">75-90%</td><td class="py-4 px-5 text-gray_dark">Bardzo wilgotne ciasto z dużymi pęcherzami powietrza.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="group/article p-6 sm:p-8 bg-gradient-to-br from-white to-gray/30 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <h2 class="text-2xl font-semibold text-gray_dark">Od czego zacząć?</h2>
        <p class="mt-4 leading-relaxed text-gray_dark">Jeśli dopiero zaczynasz, wybierz hydratację 65% dla wypieków drożdżowych albo 70% dla chleba na zakwasie. Zmieniaj ją małymi krokami, po 2–3 punkty procentowe. Rodzaj i świeżość mąki oraz sposób prowadzenia ciasta wpływają na to, ile wody rzeczywiście wchłonie.</p>
      </section>

      <aside class="relative overflow-hidden p-6 sm:p-8 bg-gradient-to-br from-gold/5 to-gold/10 border border-gold/20 rounded-lg hover:border-gold/40 transition-all duration-500 hover:shadow-lg">
        <div class="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl" aria-hidden="true"></div>
        <div class="relative z-10">
          <div class="flex items-center justify-between mb-2">
            <h2 class="text-xl font-semibold text-gray_dark">Oblicz składniki</h2>
            <span class="text-4xl opacity-20">📊</span>
          </div>
          <p class="mt-2 leading-relaxed text-gray_dark">Kalkulator hydratacji uwzględnia wodę i mąkę zawarte w zakwasie, a następnie podaje dokładne ilości składników do dodania.</p>
          <router-link class="mt-4 inline-block rounded bg-gradient-to-r from-gold to-gold/80 px-4 py-2 font-semibold text-[#2B2118] transition-all duration-300 hover:scale-105 hover:shadow-md" to="/hydration-calculator">Przejdź do kalkulatora hydratacji</router-link>
        </div>
      </aside>
    </article>
    <div
      v-if="selectedImage"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Powiększone zdjęcie wypieku"
      @click.self="selectedImage = null"
    >
      <div class="relative max-h-full max-w-4xl">
        <button class="absolute right-2 top-2 z-10 rounded-full bg-white px-3 py-1 font-semibold text-gray_dark focus:outline-none focus:ring-2 focus:ring-gold" type="button" aria-label="Zamknij powiększone zdjęcie" @click="selectedImage = null">Zamknij</button>
        <img class="max-h-[85vh] max-w-full rounded-lg object-contain" :src="selectedImage.src" :alt="selectedImage.alt" />
        <p v-if="selectedImage.source" class="mt-2 text-center text-sm text-white">
          <a class="underline" :href="selectedImage.source.url" target="_blank" rel="noreferrer">{{ selectedImage.source.label }}</a>
        </p>
      </div>
    </div>
    <NavigationBar />
  </main>
</template>