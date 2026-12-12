import type { Recipe, RecipeLanguage } from "./recipes";

/** Converts the app's readable durations ("1 h 30 min", "6 dni", "6 days") to ISO 8601. */
export function toIsoDuration(value: string) {
  const days = Number(value.match(/(\d+)\s*(?:dni|dzień|days?|d)\b/i)?.[1] ?? 0);
  const hours = Number(value.match(/(\d+)\s*h\b/i)?.[1] ?? 0);
  const minutes = Number(value.match(/(\d+)\s*min\b/i)?.[1] ?? 0);

  if (!days && !hours && !minutes) {
    return undefined;
  }

  const time = `${hours ? `${hours}H` : ""}${minutes ? `${minutes}M` : ""}`;
  return `P${days ? `${days}D` : ""}${time ? `T${time}` : ""}`;
}

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

const descriptionCopy = {
  pl: { time: "czas", difficulty: "poziom", ingredients: "Składniki", more: "i inne", outro: "Przepis krok po kroku ze zdjęciami." },
  en: { time: "total time", difficulty: "difficulty", ingredients: "Ingredients", more: "and more", outro: "Step-by-step recipe with photos." },
} as const;

/** A search-result description built from the recipe's time, difficulty and main ingredients. */
export function buildRecipeDescription(recipe: Recipe, language: RecipeLanguage, maxIngredients = 5) {
  const copy = descriptionCopy[language];
  const names = [...new Set(recipe.ingredients.map((ingredient) => cleanText(ingredient.name[language]).toLocaleLowerCase(language)))];
  const listed = names.slice(0, maxIngredients).join(", ");
  const ingredients = names.length > maxIngredients ? `${listed} ${copy.more}` : listed;

  return [
    `${cleanText(recipe.title[language])} – ${copy.time}: ${cleanText(recipe.totalTime[language])}, ${copy.difficulty}: ${cleanText(recipe.difficulty[language]).toLocaleLowerCase(language)}.`,
    `${copy.ingredients}: ${ingredients}.`,
    copy.outro,
  ].join(" ");
}

type RecipeKind = "pizza" | "sweet" | "bread";

/** What kind of bake a recipe is: pizza, a sweet bake, or bread (incl. rolls and starter). */
export function recipeKind(recipe: Recipe): RecipeKind {
  if (/pizza/i.test(recipe.title.en)) {
    return "pizza";
  }

  return recipe.category.en === "Sweet" ? "sweet" : "bread";
}

/** Up to `count` other recipes, the same kind of bake first. */
export function relatedRecipeIds(recipe: Recipe, allRecipes: readonly Recipe[], count = 3) {
  const kind = recipeKind(recipe);
  const others = allRecipes.filter((item) => item.id !== recipe.id);
  const sameKind = others.filter((item) => recipeKind(item) === kind);
  const rest = others.filter((item) => recipeKind(item) !== kind);

  return [...sameKind, ...rest].slice(0, count).map((item) => item.id);
}

/** The calculator that fits a recipe: pizza dough or bread hydration (none for sweet bakes). */
export function recipeCalculatorPath(recipe: Recipe) {
  const calculators: Record<RecipeKind, string | undefined> = {
    pizza: "/pizza-calculator",
    bread: "/hydration-calculator",
    sweet: undefined,
  };

  return calculators[recipeKind(recipe)];
}

/** schema.org Recipe data so search engines can show the recipe as a rich result. */
export function buildRecipeJsonLd(
  recipe: Recipe,
  language: RecipeLanguage,
  options: { url: string; imageUrl: string; description: string },
) {
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: cleanText(recipe.title[language]),
    description: options.description,
    url: options.url,
    image: [options.imageUrl],
    inLanguage: language,
    recipeCategory: recipe.category[language],
    totalTime: toIsoDuration(recipe.totalTime[language]),
    ...(recipe.author ? { author: { "@type": "Person", name: recipe.author } } : {}),
    recipeIngredient: recipe.ingredients.map((ingredient) =>
      cleanText(`${ingredient.amount} ${ingredient.unit[language]} ${ingredient.name[language]}`),
    ),
    recipeInstructions: recipe.steps.map((step) => ({
      "@type": "HowToStep",
      name: cleanText(step.title[language]),
      text: cleanText(step.text[language]),
      url: `${options.url}#step-${step.id}`,
    })),
  };
}

/** Serializes JSON-LD for a <script> tag without letting the content close the tag. */
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
