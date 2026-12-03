import { ProductAdapter } from "../adapters/product-adapter";
import { Product } from "../types/product";

export interface SourceError {
  source: string;
  message: string;
}

export interface SearchResult {
  products: Product[];
  errors: SourceError[];
}

export class ProductSearchService {
  constructor(private readonly adapters: ProductAdapter[]) {}

  async search(query: string): Promise<SearchResult> {
    const settled = await Promise.allSettled(
      this.adapters.map((adapter) => adapter.search(query))
    );

    const products: Product[] = [];
    const errors: SourceError[] = [];

    settled.forEach((result, i) => {
      if (result.status === "fulfilled") {
        products.push(...result.value);
      } else {
        errors.push({
          source: this.adapters[i].name,
          message: result.reason instanceof Error ? result.reason.message : "Unknown error",
        });
      }
    });

    return { products, errors };
  }
}