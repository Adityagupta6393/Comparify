import { Product } from "../types/product";
import { ProductGroup } from "./product-matcher";

export interface ScoringWeights {
  price: number;
  rating: number;
}

export const DEFAULT_WEIGHTS: ScoringWeights = { price: 0.6, rating: 0.4 };

export interface ScoredOffer extends Product {
  score: number;
}

export interface ComparedGroup {
  id: string;
  title: string;
  offers: ScoredOffer[];
  bestOfferId?: string;
  savings: number | null;
  priceSpread: number;
}

const round = (n: number, decimals = 1): number => {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
};

const isOutOfStock = (p: Product): boolean =>
  p.availability?.toLowerCase() === "out of stock";

const availabilityFactor = (p: Product): number => {
  const status = p.availability?.toLowerCase();
  if (status === "out of stock") return 0.5;
  if (status === "low stock") return 0.95;
  return 1;
};

export const scoreGroup = (
  group: ProductGroup,
  weights: ScoringWeights = DEFAULT_WEIGHTS
): ComparedGroup => {
  const totalWeight = weights.price + weights.rating;
  const wPrice = weights.price / totalWeight;
  const wRating = weights.rating / totalWeight;

  const inStock = group.offers.filter((o) => !isOutOfStock(o));
  const pricePool = inStock.length > 0 ? inStock : group.offers;
  const minPrice = Math.min(...pricePool.map((o) => o.price));

  const scored: ScoredOffer[] = group.offers
    .map((offer) => {
      const priceScore = offer.price > 0 ? minPrice / offer.price : 0;
      const ratingScore = (offer.rating ?? 2.5) / 5;
      const raw = wPrice * priceScore + wRating * ratingScore;
      return { ...offer, score: round(100 * raw * availabilityFactor(offer)) };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        (b.rating ?? 0) - (a.rating ?? 0) ||
        a.price - b.price
    );

  const best = scored.find((o) => !isOutOfStock(o));
  const inStockPrices = scored.filter((o) => !isOutOfStock(o)).map((o) => o.price);
  const allPrices = scored.map((o) => o.price);

  const savings = best
    ? round(Math.max(...inStockPrices) - best.price, 2)
    : null;
  const priceSpread = round(Math.max(...allPrices) - Math.min(...allPrices), 2);

  return {
    id: group.id,
    title: group.title,
    offers: scored,
    bestOfferId: best?.id,
    savings,
    priceSpread,
  };
};

export const compareGroups = (
  groups: ProductGroup[],
  weights: ScoringWeights = DEFAULT_WEIGHTS
): ComparedGroup[] => groups.map((g) => scoreGroup(g, weights));