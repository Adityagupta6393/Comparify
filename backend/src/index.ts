import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import { DummyJsonAdapter } from "./adapters/dummyjson.adapter";
import { FakeStoreAdapter } from "./adapters/fakestore.adapter";
import { ProductSearchService } from "./services/product-search.service";
import { ShopSimAdapter } from "./adapters/shopsim.adapter";
import { groupProducts } from "./services/product-matcher";
import { compareGroups } from "./services/scoring";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

const searchService = new ProductSearchService([
  new DummyJsonAdapter(),
  new FakeStoreAdapter(),
  new ShopSimAdapter("shopsim", 0),
  new ShopSimAdapter("budgetbazaar", 5)
]);

app.get("/api/test/search", async (req: Request, res: Response) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) {
    return res.status(400).json({ error: "Query parameter 'q' is required" });
  }
  res.json(await searchService.search(q));
});

app.get("/api/test/groups", async (req: Request, res: Response) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) {
    return res.status(400).json({ error: "Query parameter 'q' is required" });
  }
  const { products, errors } = await searchService.search(q);
  res.json({ groups: groupProducts(products), errors });
});

app.get("/api/test/scored", async (req: Request, res: Response) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) {
    return res.status(400).json({ error: "Query parameter 'q' is required" });
  }
  const { products, errors } = await searchService.search(q);
  res.json({ results: compareGroups(groupProducts(products)), errors });
});

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

start();