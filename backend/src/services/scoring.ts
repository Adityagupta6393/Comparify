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
  cheapestOfferId?: string;
  comparable: boolean;       // at least 2 in-stock offers
  savings: number | null;    // best pick vs priciest in-stock offer
  extraCost: number | null;  // best pick vs cheapest in-stock offer (0 = it is the cheapest)
  priceSpread: number;       // highest minus lowest price, all offers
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
  const totalWeight = weights.price + weights.rating || 1;
  const wPrice = weights.price / totalWeight;
  const wRating = weights.rating / totalWeight;

  const inStockOffers = group.offers.filter((o) => !isOutOfStock(o));
  const pricePool = inStockOffers.length > 0 ? inStockOffers : group.offers;
  const minPrice = Math.min(...pricePool.map((o) => o.price));

  const scored: ScoredOffer[] = group.offers
    .map((offer) => {
      // capped at 1 so a cheap out-of-stock offer can't push scores past 100
      const priceScore = offer.price > 0 ? Math.min(1, minPrice / offer.price) : 0;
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

  const scoredInStock = scored.filter((o) => !isOutOfStock(o));
  const best = scoredInStock[0];
  const cheapest = scoredInStock.reduce<ScoredOffer | undefined>(
    (min, o) => (!min || o.price < min.price ? o : min),
    undefined
  );

  const comparable = scoredInStock.length >= 2;
  const inStockPrices = scoredInStock.map((o) => o.price);
  const allPrices = scored.map((o) => o.price);

  return {
    id: group.id,
    title: group.title,
    offers: scored,
    bestOfferId: best?.id,
    cheapestOfferId: cheapest?.id,
    comparable,
    savings:
      best && comparable
        ? round(Math.max(...inStockPrices) - best.price, 2)
        : null,
    extraCost: best && cheapest ? round(best.price - cheapest.price, 2) : null,
    priceSpread: round(Math.max(...allPrices) - Math.min(...allPrices), 2),
  };
};

export const compareGroups = (
  groups: ProductGroup[],
  weights: ScoringWeights = DEFAULT_WEIGHTS
): ComparedGroup[] => groups.map((g) => scoreGroup(g, weights));