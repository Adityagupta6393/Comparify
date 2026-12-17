import { Router, Request, Response } from "express";
import { ProductSearchService } from "../services/product-search.service";
import { groupProducts } from "../services/product-matcher";
import {
  compareGroups,
  ComparedGroup,
  DEFAULT_WEIGHTS,
  ScoringWeights,
} from "../services/scoring";

// Returns the fallback when the param is missing, NaN when it is invalid
const readNumber = (raw: unknown, fallback: number): number => {
  if (raw === undefined) return fallback;
  if (typeof raw !== "string" || raw.trim() === "") return NaN;
  return Number(raw);
};

const topScore = (group: ComparedGroup): number => {
  if (!group.bestOfferId) return -1; // nothing in stock, sort last
  return group.offers.find((o) => o.id === group.bestOfferId)?.score ?? -1;
};

export const createCompareRouter = (
  searchService: ProductSearchService
): Router => {
  const router = Router();

  router.get("/", async (req: Request, res: Response) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (q.length < 2 || q.length > 100) {
      return res
        .status(400)
        .json({ error: "Query parameter 'q' must be 2 to 100 characters" });
    }

    const weights: ScoringWeights = {
      price: readNumber(req.query.priceWeight, DEFAULT_WEIGHTS.price),
      rating: readNumber(req.query.ratingWeight, DEFAULT_WEIGHTS.rating),
    };
    const weightsValid =
      Number.isFinite(weights.price) &&
      Number.isFinite(weights.rating) &&
      weights.price >= 0 &&
      weights.rating >= 0 &&
      weights.price + weights.rating > 0;
    if (!weightsValid) {
      return res.status(400).json({
        error: "priceWeight and ratingWeight must be numbers >= 0, and not both 0",
      });
    }

    const limit = readNumber(req.query.limit, 20);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      return res
        .status(400)
        .json({ error: "limit must be a whole number from 1 to 50" });
    }

    try {
      const { products, errors } = await searchService.search(q);

      if (products.length === 0 && errors.length > 0) {
        return res
          .status(502)
          .json({ error: "Could not reach any product source", errors });
      }

      const all = compareGroups(groupProducts(products), weights).sort(
        (a, b) => topScore(b) - topScore(a)
      );

      return res.json({
        query: q,
        weights,
        total: all.length,
        count: Math.min(all.length, limit),
        results: all.slice(0, limit),
        errors,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Something went wrong while comparing products" });
    }
  });

  return router;
};