import { Product } from "../types/product";
import { ProductAdapter } from "./product-adapter";
import { DummyJsonAdapter } from "./dummyjson.adapter";

// Simulated store for demo purposes: re-prices and re-titles DummyJSON products
export class ShopSimAdapter implements ProductAdapter {
  readonly name = "shopsim";
  private readonly base = new DummyJsonAdapter();

  async search(query: string): Promise<Product[]> {
    const items = await this.base.search(query);
    return items.map((p) => this.simulate(p));
  }

  private simulate(p: Product): Product {
    const n = Number(p.id.split("-").pop());

    const priceFactor = 0.9 + ((n * 7) % 26) / 100; // 0.90 to 1.15
    const ratingShift = (((n * 3) % 9) - 4) / 10; // -0.4 to +0.4

    let title = p.title;
    if (n % 3 === 0) title = `${p.title} - New Sealed`;
    else if (n % 3 === 1) title = `${p.title} (Official Warranty)`;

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
      productUrl: `https://example.com/shopsim/products/${n}`,
    };
  }
}