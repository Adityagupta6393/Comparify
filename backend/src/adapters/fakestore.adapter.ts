import { Product } from "../types/product";
import { ProductAdapter } from "./product-adapter";

interface FakeStoreProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: { rate: number; count: number };
}

export class FakeStoreAdapter implements ProductAdapter {
  readonly name = "fakestore";

  async search(query: string): Promise<Product[]> {
    const res = await fetch("https://fakestoreapi.com/products", {
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error(`FakeStore request failed with status ${res.status}`);
    }

    const all = (await res.json()) as FakeStoreProduct[];
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);

    return all
      .filter((p) => {
        const text = `${p.title} ${p.description} ${p.category}`.toLowerCase();
        return words.every((w) => text.includes(w));
      })
      .map((p) => this.toProduct(p));
  }

  private toProduct(p: FakeStoreProduct): Product {
    return {
      id: `${this.name}-${p.id}`,
      source: this.name,
      title: p.title,
      category: p.category,
      price: p.price,
      currency: "USD",
      rating: p.rating?.rate,
      reviewCount: p.rating?.count,
      imageUrl: p.image,
      productUrl: `https://fakestoreapi.com/products/${p.id}`,
    };
  }
}