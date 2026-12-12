import { describe, expect, it } from "vitest";

import {
  buildRecipeDescription,
  buildRecipeJsonLd,
  recipeCalculatorPath,
  relatedRecipeIds,
  serializeJsonLd,
  toIsoDuration,
} from "./recipeSchema";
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

describe("buildRecipeDescription", () => {
  const recipe = (id: number) => recipes.find((item) => item.id === id)!;

  it("summarizes time, difficulty and main ingredients in each language", () => {
    expect(buildRecipeDescription(recipe(3), "pl")).toBe(
      "Szybki chleb drożdżowy – czas: 2 h, poziom: łatwy. Składniki: woda, mąka, sól, suche drożdże, cukier. Przepis krok po kroku ze zdjęciami.",
    );
    expect(buildRecipeDescription(recipe(3), "en")).toContain("Fast yeast bread – total time: 2 h, difficulty: beginner.");
  });

  it("shortens long ingredient lists", () => {
    expect(buildRecipeDescription(recipe(4), "pl")).toContain("i inne.");
  });
});

describe("related recipes", () => {
  const recipe = (id: number) => recipes.find((item) => item.id === id)!;

  it("suggests the same kind of bake first and never the recipe itself", () => {
    const pizza = relatedRecipeIds(recipe(5), recipes);
    const bread = relatedRecipeIds(recipe(3), recipes);

    expect(pizza[0]).toBe(7);
    expect(pizza).not.toContain(5);
    expect(bread).toHaveLength(3);
    expect(bread.every((id) => !/pizza/i.test(recipe(id).title.en))).toBe(true);
  });

  it("links pizza to the pizza calculator and bread to the hydration calculator", () => {
    expect(recipeCalculatorPath(recipe(7))).toBe("/pizza-calculator");
    expect(recipeCalculatorPath(recipe(0))).toBe("/hydration-calculator");
    expect(recipeCalculatorPath(recipe(4))).toBeUndefined();
  });
});
