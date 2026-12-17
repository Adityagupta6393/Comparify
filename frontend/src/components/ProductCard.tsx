import Image from "next/image";
import { formatPrice, storeLabel } from "@/lib/format";
import type { ComparedGroup } from "@/types/compare";

function getVerdict(group: ComparedGroup): { text: string; className: string } {
  const best = group.offers.find((o) => o.id === group.bestOfferId);
  const neutral = "bg-gray-100 text-gray-700";

  if (!best) {
    return { text: "Currently unavailable in every store", className: neutral };
  }
  if (!group.comparable) {
    return {
      text: `Only ${storeLabel(best.source)} has this in stock`,
      className: neutral,
    };
  }

  const extra = group.extraCost ?? 0;
  const savings = group.savings ?? 0;

  if (extra > 0) {
    return {
      text: `Best overall score. Costs ${formatPrice(extra, best.currency)} more than the cheapest offer.`,
      className: "bg-amber-50 text-amber-800",
    };
  }
  if (savings > 0) {
    return {
      text: `Save ${formatPrice(savings, best.currency)} compared with the priciest store`,
      className: "bg-green-50 text-green-800",
    };
  }
  return { text: "Same price in every store", className: neutral };
}

const availabilityClass = (availability?: string): string => {
  switch (availability?.toLowerCase()) {
    case "in stock":
      return "text-green-700";
    case "low stock":
      return "text-amber-700";
    case "out of stock":
      return "text-red-700";
    default:
      return "text-gray-500";
  }
};

export default function ProductCard({ group }: { group: ComparedGroup }) {
  const best = group.offers.find((o) => o.id === group.bestOfferId);
  const lead = best ?? group.offers[0];
  const verdict = getVerdict(group);

  return (
    <article className="rounded-xl border border-gray-200 p-4">
      <div className="flex gap-4">
        {lead.imageUrl ? (
          <Image
            src={lead.imageUrl}
            alt={group.title}
            width={80}
            height={80}
            className="h-20 w-20 shrink-0 rounded-lg bg-gray-50 object-contain"
          />
        ) : (
          <div className="h-20 w-20 shrink-0 rounded-lg bg-gray-100" />
        )}
        <div className="min-w-0">
          <h2 className="font-semibold">{group.title}</h2>
          <p className="text-sm text-gray-500">
            {[lead.brand, lead.category].filter(Boolean).join(" · ")}
          </p>
          <p className={`mt-2 inline-block rounded-md px-2 py-1 text-sm ${verdict.className}`}>
            {verdict.text}
          </p>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-gray-500">
            <tr>
              <th className="py-2 pr-3 font-medium">Store</th>
              <th className="py-2 pr-3 font-medium">Price</th>
              <th className="py-2 pr-3 font-medium">Rating</th>
              <th className="py-2 pr-3 font-medium">Stock</th>
              <th className="py-2 pr-3 font-medium">Score</th>
              <th className="py-2 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {group.offers.map((offer) => {
              const isBest = offer.id === group.bestOfferId;
              const isCheapest = offer.id === group.cheapestOfferId;
              return (
                <tr
                  key={offer.id}
                  className={isBest ? "bg-green-50" : "border-t border-gray-100"}
                >
                  <td className="py-2 pr-3 font-medium">
                    {storeLabel(offer.source)}
                    {isBest && (
                      <span className="ml-2 rounded bg-green-600 px-1.5 py-0.5 text-xs font-normal text-white">
                        Best pick
                      </span>
                    )}
                    {isCheapest && (
                      <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-xs font-normal text-blue-800">
                        Lowest price
                      </span>
                    )}
                  </td>
                  <td className="py-2 pr-3 whitespace-nowrap">
                    {formatPrice(offer.price, offer.currency)}
                    {offer.originalPrice !== undefined &&
                      offer.originalPrice > offer.price && (
                        <span className="ml-1 text-xs text-gray-400 line-through">
                          {formatPrice(offer.originalPrice, offer.currency)}
                        </span>
                      )}
                  </td>
                  <td className="py-2 pr-3 whitespace-nowrap">
                    {offer.rating !== undefined
                      ? `${offer.rating.toFixed(1)} ★`
                      : "No rating"}
                  </td>
                  <td className={`py-2 pr-3 whitespace-nowrap ${availabilityClass(offer.availability)}`}>
                    {offer.availability ?? "Unknown"}
                  </td>
                  <td className="py-2 pr-3">{offer.score}</td>
                  <td className="py-2">
                    {offer.productUrl && (
                      <a
                        href={offer.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 underline"
                      >
                        View
                      </a>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}