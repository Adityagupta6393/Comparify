import { Suspense } from "react";
import Form from "next/form";
import { ApiError, getComparison } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { CompareResponse } from "@/types/compare";
import ProductCard from "@/components/ProductCard";

type SearchParams = Promise<{ q?: string }>;

export default function ComparePage({
    searchParams,
}: {
    searchParams: SearchParams;
}) {
    return (
        <main className="mx-auto max-w-3xl px-4 py-8">
            <Suspense fallback={<p className="text-gray-600">Comparing prices...</p>}>
                <CompareContent searchParams={searchParams} />
            </Suspense>
        </main>
    );
}

async function CompareContent({ searchParams }: { searchParams: SearchParams }) {
    const { q = "" } = await searchParams;
    const query = q.trim();

    let data: CompareResponse | null = null;
    let error: string | null = null;

    if (query) {
        try {
            data = await getComparison(query);
        } catch (e) {
            error = e instanceof ApiError ? e.message : "Something went wrong";
        }
    }

    return (
        <>
            <Form action="/compare" className="flex gap-2">
                <input
                    name="q"
                    type="search"
                    required
                    minLength={2}
                    maxLength={100}
                    defaultValue={query}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-black"
                />
                <button type="submit" className="rounded-lg bg-black px-5 py-2 text-white">
                    Compare
                </button>
            </Form>

            {!query && <p className="mt-8 text-gray-600">Enter a product to compare.</p>}

            {error && (
                <p className="mt-8 rounded-lg bg-red-50 p-4 text-red-700">{error}</p>
            )}

            {data && data.errors.length > 0 && (
                <p className="mt-6 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
                    Couldn&apos;t reach: {data.errors.map((e) => e.source).join(", ")}. Showing
                    results from the other stores.
                </p>
            )}

            {data && data.results.length === 0 && (
                <p className="mt-8 text-gray-600">No products found for &quot;{query}&quot;.</p>
            )}

            {data && data.results.length > 0 && (
                <>
                    <p className="mt-6 text-sm text-gray-600">
                        Showing {data.count} of {data.total} products for &quot;{data.query}&quot;
                    </p>
                    <ul className="mt-4 space-y-4">
                        {data.results.map((group) => (
                            <li key={group.id}>
                                <ProductCard group={group} />
                            </li>
                        ))}
                    </ul>
                    <p className="mt-6 text-xs text-gray-500">
                        ShopSim and BudgetBazaar are simulated stores with demo data. Their links are placeholders.
                    </p>
                </>
            )}
        </>
    );
}