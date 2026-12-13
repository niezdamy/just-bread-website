import HomePage from "./pages/Home.vue";
import FaqPage from "./pages/Faq.vue";
import PrivacyPage from "./pages/Privacy.vue";
import ContactPage from "./pages/Contact.vue";
import PizzaCalculatorPage from "./pages/PizzaCalculator.vue";
import HydrationCalculatorPage from "./pages/HydrationCalculator.vue";
import HydrationGuidePage from "./pages/HydrationGuide.vue";
import RecipesPage from "./pages/Recipes.vue";
import RecipeDetailPage from "./pages/RecipeDetail.vue";
import type { RouteRecordRaw } from "vue-router";
import { recipes } from "./recipes";
import { localePath, locales } from "./seo";

const pages: RouteRecordRaw[] = [
  { path: "/", component: HomePage },
  { path: "/pizza-calculator", component: PizzaCalculatorPage },
  { path: "/hydration-calculator", component: HydrationCalculatorPage },
  { path: "/hydration-guide", component: HydrationGuidePage },
  { path: "/recipes", component: RecipesPage },
  ...recipes.map((recipe) => ({
    path: `/recipes/${recipe.id}`,
    component: RecipeDetailPage,
    props: { recipeId: recipe.id },
  })),
  { path: "/faq", component: FaqPage },
  { path: "/privacy", component: PrivacyPage },
  { path: "/contact", component: ContactPage },
];

// Every page exists in each language: Polish at the root, English under /en.
export const routes: RouteRecordRaw[] = [
  ...locales.flatMap((locale) =>
    pages.map((page) => ({
      ...page,
      path: localePath(page.path, locale),
      meta: { locale },
    }) as RouteRecordRaw),
  ),
  // Legacy URL used by the App Store and Google Play listings.
  { path: "/privacy-policy", redirect: "/privacy" },
];
