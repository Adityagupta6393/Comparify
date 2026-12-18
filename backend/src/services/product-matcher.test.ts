import { describe, it, expect } from "vitest";
import { groupProducts, similarity } from "./product-matcher";
import { Product } from "../types/product";

const make = (overrides: Partial<Product>): Product => ({
  id: "a-1",
  source: "a",
  title: "Test Product",
  category: "phones",
  price: 100,
  currency: "USD",
  ...overrides,
});

describe("similarity", () => {
  it("ignores noise words like 'New Sealed'", () => {
    expect(similarity("iPhone 13 Pro", "iPhone 13 Pro - New Sealed")).toBe(1);
  });

  it("treats different model numbers as different products", () => {
    expect(similarity("iPhone 13", "iPhone 15")).toBe(0);
  });

  it("scores unrelated products low", () => {
    expect(similarity("Oppo K1", "Samsung Galaxy S7")).toBeLessThan(0.7);
  });
});

describe("groupProducts", () => {
  it("groups the same product from different stores", () => {
    const groups = groupProducts([
      make({ id: "a-1", source: "a", title: "Realme X" }),
      make({ id: "b-1", source: "b", title: "Realme X - New Sealed" }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].offers).toHaveLength(2);
  });

  it("never puts two offers from the same store in one group", () => {
    const groups = groupProducts([
      make({ id: "a-1", source: "a", title: "Realme X" }),
      make({ id: "a-2", source: "a", title: "Realme X" }),
    ]);
    expect(groups).toHaveLength(2);
  });

  it("keeps different model numbers apart", () => {
    const groups = groupProducts([
      make({ id: "a-1", source: "a", title: "iPhone 13" }),
      make({ id: "b-1", source: "b", title: "iPhone 15" }),
    ]);
    expect(groups).toHaveLength(2);
  });

  it("keeps 'Pro' and 'Pro Max' apart", () => {
    const groups = groupProducts([
      make({ id: "a-1", source: "a", title: "iPhone 13 Pro" }),
      make({ id: "b-1", source: "b", title: "iPhone 13 Pro Max" }),
    ]);
    expect(groups).toHaveLength(2);
  });
});