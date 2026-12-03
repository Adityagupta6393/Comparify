import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import { DummyJsonAdapter } from "./adapters/dummyjson.adapter";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

const dummyJson = new DummyJsonAdapter();

app.get("/api/test/dummyjson", async (req: Request, res: Response) => {
  const q = String(req.query.q ?? "phone");
  try {
    res.json(await dummyJson.search(q));
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: "Failed to fetch from DummyJSON" });
  }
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