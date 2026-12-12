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
