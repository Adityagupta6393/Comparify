import { Product } from "../types/product";

export interface ProductGroup {
  id: string;
  title: string;
  offers: Product[];
}

const NOISE_WORDS = new Set([
  "new", "sealed", "official", "warranty", "unlocked",
  "with", "the", "and", "for", "of",
]);

const tokenize = (title: string): string[] =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !NOISE_WORDS.has(t));

const numericTokens = (tokens: Set<string>): string =>
  [...tokens].filter((t) => /\d/.test(t)).sort().join(",");

export const similarity = (a: string, b: string): number => {
  const ta = new Set(tokenize(a));
  const tb = new Set(tokenize(b));
  if (ta.size === 0 || tb.size === 0) return 0;

  // Different model numbers means different products
  if (numericTokens(ta) !== numericTokens(tb)) return 0;

  // "Pro" vs "Pro Max" (or "Plus", "Mini", ...) means different products
  if (variantTokens(ta) !== variantTokens(tb)) return 0;

  const shared = [...ta].filter((t) => tb.has(t)).length;
  const total = new Set([...ta, ...tb]).size;
  return shared / total;
};

export const groupProducts = (
  products: Product[],
  threshold = 0.7
): ProductGroup[] => {
  const groups: ProductGroup[] = [];

  for (const product of products) {
    let best: ProductGroup | undefined;
    let bestScore = 0;

    for (const group of groups) {
      if (group.offers.some((o) => o.source === product.source)) continue;

      const score = similarity(group.title, product.title);
      if (score >= threshold && score > bestScore) {
        best = group;
        bestScore = score;
      }
    }

    if (best) {
      best.offers.push(product);
    } else {
      groups.push({ id: product.id, title: product.title, offers: [product] });
    }
  }

  return groups;
};

const VARIANT_WORDS = new Set([
  "pro", "max", "plus", "mini", "ultra", "lite", "se", "xl", "fe",
]);

const variantTokens = (tokens: Set<string>): string =>
  [...tokens].filter((t) => VARIANT_WORDS.has(t)).sort().join(",");