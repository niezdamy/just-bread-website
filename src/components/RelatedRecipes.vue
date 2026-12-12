<script setup lang="ts">
import { computed, useId } from "vue";
import { useLocale, useLocalePath } from "../composables/useSeo";
import { getRecipeImage, getRecipeImageSrcSet, recipes } from "../recipes";

const props = defineProps<{ recipeIds: number[]; title: string }>();

const locale = useLocale();
const lp = useLocalePath();
const headingId = `related-recipes-${useId()}`;

const items = computed(() =>
  props.recipeIds
    .map((id) => recipes.find((recipe) => recipe.id === id))
    .filter((recipe) => recipe !== undefined),
);
</script>

<template>
  <section v-if="items.length" :aria-labelledby="headingId">
    <h2 :id="headingId" class="text-2xl font-semibold text-[#2b2118]">{{ title }}</h2>
    <ul class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="recipe in items" :key="recipe.id">
        <RouterLink
          :to="lp(`/recipes/${recipe.id}`)"
          class="group flex h-full items-center gap-4 rounded-2xl border border-[#eee7dd] bg-white p-3 hover:border-[#b98232] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown"
        >
          <picture class="shrink-0">
            <source type="image/avif" :srcset="getRecipeImageSrcSet(recipe.image, 'avif')" sizes="80px" />
            <img
              :src="getRecipeImage(recipe.image)"
              :srcset="getRecipeImageSrcSet(recipe.image)"
              sizes="80px"
              alt=""
              width="80"
              height="80"
              loading="lazy"
              class="h-20 w-20 rounded-xl object-cover"
            />
          </picture>
          <span class="min-w-0">
            <span class="block font-semibold text-[#2b2118] group-hover:underline">{{ recipe.title[locale].trim() }}</span>
            <span class="mt-1 block text-sm text-gray_dark">{{ recipe.category[locale] }} · {{ recipe.totalTime[locale].trim() }}</span>
          </span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

