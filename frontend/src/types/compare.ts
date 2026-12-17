export interface Offer {
  id: string;
  source: string;
  title: string;
  brand?: string;
  category: string;
  price: number;
  originalPrice?: number;
  currency: string;
  rating?: number;
  reviewCount?: number;
  imageUrl?: string;
  productUrl?: string;
  availability?: string;
  score: number;
}

export interface ComparedGroup {
  id: string;
  title: string;
  offers: Offer[];
  bestOfferId?: string;
  cheapestOfferId?: string;
  comparable: boolean;
  savings: number | null;
  extraCost: number | null;
  priceSpread: number;
}

export interface SourceError {
  source: string;
  message: string;
}

export interface CompareResponse {
  query: string;
  weights: { price: number; rating: number };
  total: number;
  count: number;
  results: ComparedGroup[];
  errors: SourceError[];
}