import { describe, it, expect } from "vitest";
import { scoreGroup } from "./scoring";
import { ProductGroup } from "./product-matcher";
import { Product } from "../types/product";

const offer = (overrides: Partial<Product>): Product => ({
  id: "s-1",
  source: "s",
  title: "Phone",
  category: "phones",
  price: 100,
  currency: "USD",
  rating: 4,
  availability: "In Stock",
  ...overrides,
});

const group = (offers: Product[]): ProductGroup => ({
  id: "g",
  title: "Phone",
  offers,
});

describe("scoreGroup", () => {
  it("picks the cheaper offer when ratings are equal", () => {
    const result = scoreGroup(
      group([
        offer({ id: "a", source: "a", price: 100 }),
        offer({ id: "b", source: "b", price: 120 }),
      ])
    );
    expect(result.bestOfferId).toBe("a");
    expect(result.savings).toBe(20);
    expect(result.extraCost).toBe(0);
  });

  it("can pick a slightly pricier offer with a much better rating", () => {
    const result = scoreGroup(
      group([
        offer({ id: "a", source: "a", price: 100, rating: 2 }),
        offer({ id: "b", source: "b", price: 105, rating: 5 }),
      ])
    );
    expect(result.bestOfferId).toBe("b");
    expect(result.cheapestOfferId).toBe("a");
    expect(result.extraCost).toBe(5);
    expect(result.savings).toBe(0);
  });

  it("never recommends an out-of-stock offer, and keeps scores at 100 or below", () => {
    const result = scoreGroup(
      group([
        offer({ id: "a", source: "a", price: 50, rating: 5, availability: "Out of Stock" }),
        offer({ id: "b", source: "b", price: 100, rating: 3 }),
      ])
    );
    expect(result.bestOfferId).toBe("b");
    expect(result.offers.every((o) => o.score <= 100)).toBe(true);
  });

  it("has no best pick when nothing is in stock", () => {
    const result = scoreGroup(
      group([
        offer({ id: "a", source: "a", availability: "Out of Stock" }),
        offer({ id: "b", source: "b", availability: "Out of Stock" }),
      ])
    );
    expect(result.bestOfferId).toBeUndefined();
    expect(result.savings).toBeNull();
    expect(result.extraCost).toBeNull();
    expect(result.comparable).toBe(false);
  });

  it("marks a group with one in-stock offer as not comparable", () => {
    const result = scoreGroup(
      group([
        offer({ id: "a", source: "a", price: 100 }),
        offer({ id: "b", source: "b", price: 90, availability: "Out of Stock" }),
      ])
    );
    expect(result.bestOfferId).toBe("a");
    expect(result.comparable).toBe(false);
    expect(result.savings).toBeNull();
  });

  it("reports zero savings when every price is the same", () => {
    const result = scoreGroup(
      group([
        offer({ id: "a", source: "a", price: 723.68, rating: 2.51 }),
        offer({ id: "b", source: "b", price: 723.68, rating: 2.4 }),
      ])
    );
    expect(result.bestOfferId).toBe("a");
    expect(result.savings).toBe(0);
    expect(result.extraCost).toBe(0);
  });

  it("follows the weights: price only picks the cheapest, rating only picks the best rated", () => {
    const g = group([
      offer({ id: "a", source: "a", price: 100, rating: 2 }),
      offer({ id: "b", source: "b", price: 105, rating: 5 }),
    ]);
    expect(scoreGroup(g, { price: 1, rating: 0 }).bestOfferId).toBe("a");
    expect(scoreGroup(g, { price: 0, rating: 1 }).bestOfferId).toBe("b");
  });
});