import { Product } from "../types/product";

export interface ProductAdapter {
  readonly name: string;
  search(query: string): Promise<Product[]>;
}