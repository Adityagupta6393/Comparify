import type { CompareResponse } from "@/types/compare";

const API_URL = process.env.API_URL ?? "http://localhost:5000";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function getComparison(q: string): Promise<CompareResponse> {
  const url = `${API_URL}/api/compare?q=${encodeURIComponent(q)}`;

  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store" });
  } catch {
    throw new ApiError(
      "Cannot reach the Comparify API. Is the backend running?",
      503
    );
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(body?.error ?? `Request failed (${res.status})`, res.status);
  }

  return (await res.json()) as CompareResponse;
}