import { Product } from "../types/product";
import { ProductAdapter } from "./product-adapter";

interface DummyJsonProduct {
  id: number;
  title: string;
  brand?: string;
  category: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  reviews?: unknown[];
  thumbnail?: string;
  availabilityStatus?: string;
}

interface DummyJsonResponse {
  products: DummyJsonProduct[];
}

export class DummyJsonAdapter implements ProductAdapter {
  readonly name = "dummyjson";

  async search(query: string): Promise<Product[]> {
    const url = `https://dummyjson.com/products/search?q=${encodeURIComponent(query)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });

    if (!res.ok) {
      throw new Error(`DummyJSON request failed with status ${res.status}`);
    }

    const data = (await res.json()) as DummyJsonResponse;
    return data.products.map((p) => this.toProduct(p));
  }

  private toProduct(p: DummyJsonProduct): Product {
    const discount = p.discountPercentage ?? 0;
    const finalPrice = Math.round(p.price * (1 - discount / 100) * 100) / 100;

    return {
      id: `${this.name}-${p.id}`,
      source: this.name,
      title: p.title,
      brand: p.brand,
      category: p.category,
      price: finalPrice,
      originalPrice: p.price,
      currency: "USD",
      rating: p.rating,
      reviewCount: p.reviews?.length,
      imageUrl: p.thumbnail,
      productUrl: `https://dummyjson.com/products/${p.id}`,
      availability: p.availabilityStatus,
    };
  }
}