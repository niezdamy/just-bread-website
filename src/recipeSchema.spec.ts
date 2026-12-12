import { describe, expect, it } from "vitest";

import { buildRecipeJsonLd, serializeJsonLd, toIsoDuration } from "./recipeSchema";
import { recipes } from "./recipes";

describe("toIsoDuration", () => {
  it.each([
    ["2 h", "PT2H"],
    ["1 h 30 min", "PT1H30M"],
    ["6 dni", "P6D"],
    ["6 days", "P6D"],
    ["13 h ", "PT13H"],
  ])("converts %s to %s", (input, expected) => {
    expect(toIsoDuration(input)).toBe(expected);
  });

  it("converts every recipe's total time", () => {
    for (const recipe of recipes) {
      expect(toIsoDuration(recipe.totalTime.pl)).toBeDefined();
      expect(toIsoDuration(recipe.totalTime.en)).toBe(toIsoDuration(recipe.totalTime.pl));
    }
  });
});

describe("buildRecipeJsonLd", () => {
  it("describes the recipe with ingredients and steps in the page language", () => {
    const recipe = recipes.find((item) => item.id === 3)!;
    const data = buildRecipeJsonLd(recipe, "pl", {
      url: "https://justbread.app/recipes/3",
      imageUrl: "https://justbread.app/assets/bread.jpg",
      description: "Opis",
    });

    expect(data["@type"]).toBe("Recipe");
    expect(data.name).toBe("Szybki chleb drożdżowy");
    expect(data.totalTime).toBe("PT2H");
    expect(data.recipeIngredient).toHaveLength(recipe.ingredients.length);
    expect(data.recipeInstructions[0]).toMatchObject({
      "@type": "HowToStep",
      url: `https://justbread.app/recipes/3#step-${recipe.steps[0].id}`,
    });
    expect(data.recipeInstructions[0].text).not.toMatch(/\n/);
  });

  it("escapes markup so the data cannot close its script tag", () => {
    expect(serializeJsonLd({ name: "</script>" })).not.toContain("</script>");
  });
});
