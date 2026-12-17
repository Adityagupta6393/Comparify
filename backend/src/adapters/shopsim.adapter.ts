import { Product } from "../types/product";
import { ProductAdapter } from "./product-adapter";
import { DummyJsonAdapter } from "./dummyjson.adapter";

// Simulated store for demo purposes: re-prices and re-titles DummyJSON products
export class ShopSimAdapter implements ProductAdapter {
  private readonly base = new DummyJsonAdapter();

  constructor(
    readonly name: string = "shopsim",
    private readonly seed: number = 0
  ) {}

  async search(query: string): Promise<Product[]> {
    const items = await this.base.search(query);
    return items.map((p) => this.simulate(p));
  }

  private simulate(p: Product): Product {
    const n = Number(p.id.split("-").pop());
    const k = n + this.seed;

    const priceFactor = 0.9 + ((k * 7) % 26) / 100; // 0.90 to 1.15
    const ratingShift = (((k * 3) % 9) - 4) / 10; // -0.4 to +0.4

    let title = p.title;
    if (k % 3 === 0) title = `${p.title} - New Sealed`;
    else if (k % 3 === 1) title = `${p.title} (Official Warranty)`;

    return {
      ...p,
      id: `${this.name}-${n}`,
      source: this.name,
      title,
      price: Math.round(p.price * priceFactor * 100) / 100,
      originalPrice: undefined,
      rating:
        p.rating === undefined
          ? undefined
          : Math.min(5, Math.max(0, Math.round((p.rating + ratingShift) * 10) / 10)),
      productUrl: `https://example.com/${this.name}/products/${n}`,
    };
  }
}