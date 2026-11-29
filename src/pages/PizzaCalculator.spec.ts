import { mount } from "@vue/test-utils";
import { createHead } from "@unhead/vue/client";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { createI18n } from "vue-i18n";
import PizzaCalculator from "./PizzaCalculator.vue";

function mountCalculator(attachTo?: HTMLElement) {
  const i18n = createI18n({
    legacy: false,
    locale: "pl",
    messages: { pl: {} },
  });

  return mount(PizzaCalculator, {
    attachTo,
    global: {
      plugins: [i18n, createHead()],
      stubs: {
        NavigationBar: true,
        RouterLink: true,
      },
    },
  });
}

describe("PizzaCalculator", () => {
  it("keeps rendering zero ingredient amounts when the portions field is cleared", async () => {
    const wrapper = mountCalculator();

    await wrapper.get('input[type="number"]').setValue("");

    expect(wrapper.findAll("dd").map((element) => element.text())).toEqual(["0.0 g", "0.0 g", "0.0 g", "0.0 g"]);
    wrapper.unmount();
  });

  it("uses the Roman tonda profile and includes olive oil", async () => {
    const wrapper = mountCalculator();

    await wrapper.get("#pizza-type").setValue("roman");

    expect(wrapper.findAll('input[type="range"]')[1].element).toHaveProperty("value", "58");
    expect(wrapper.findAll("dd").map((element) => element.text())).toEqual([
      "615 g",
      "357 g",
      "15 g",
      "12 g",
      "0.6 g",
    ]);
    expect(wrapper.get('[role="tooltip"]').text()).toContain("chrupiący");
    wrapper.unmount();
  });

  it("dismisses a hovered tooltip with Escape even when focus is elsewhere, and reopens after leaving", async () => {
    const wrapper = mountCalculator(document.body);
    const trigger = wrapper.get<HTMLButtonElement>('button[aria-describedby="pizza-type-tooltip"]');
    const hoverArea = trigger.element.parentElement!;
    const tooltip = wrapper.get('[role="tooltip"]');

    expect(tooltip.isVisible()).toBe(false);
    wrapper.get<HTMLSelectElement>("#pizza-type").element.focus();
    hoverArea.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    expect(tooltip.isVisible()).toBe(true);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(tooltip.isVisible()).toBe(false);

    hoverArea.dispatchEvent(new MouseEvent("mouseleave"));
    hoverArea.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    expect(tooltip.isVisible()).toBe(true);
    wrapper.unmount();
  });

  it("keeps a dismissed tooltip hidden while its trigger remains focused or hovered", async () => {
    const wrapper = mountCalculator(document.body);
    const trigger = wrapper.get<HTMLButtonElement>('button[aria-describedby="pizza-type-tooltip"]');
    const hoverArea = trigger.element.parentElement!;
    const tooltip = wrapper.get('[role="tooltip"]');

    trigger.element.focus();
    await nextTick();
    expect(tooltip.isVisible()).toBe(true);
    hoverArea.dispatchEvent(new MouseEvent("mouseenter"));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(tooltip.isVisible()).toBe(false);
    expect(document.activeElement).toBe(trigger.element);

    hoverArea.dispatchEvent(new MouseEvent("mouseleave"));
    hoverArea.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    expect(tooltip.isVisible()).toBe(false);

    trigger.element.blur();
    hoverArea.dispatchEvent(new MouseEvent("mouseleave"));
    trigger.element.focus();
    await nextTick();
    expect(tooltip.isVisible()).toBe(true);
    wrapper.unmount();
  });
});