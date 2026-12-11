import { useMemo, useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';

export default function CropMarketPrices({ prices = [] }) {
  const [expandedCrop, setExpandedCrop] = useState(null);

  const crops = useMemo(() => {
    const groups = new Map();
    prices.forEach((price) => {
      const cropName = price.crop_name || 'Crop';
      const marketName = price.market_name || 'Market';
      if (!groups.has(cropName)) groups.set(cropName, new Map());
      const markets = groups.get(cropName);
      if (!markets.has(marketName)) markets.set(marketName, []);
      markets.get(marketName).push(price);
    });

    return [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, markets]) => ({
        name,
        markets: [...markets.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([marketName, entries]) => ({ marketName, entries })),
      }));
  }, [prices]);

  if (crops.length === 0) return null;
  const activeCrop = expandedCrop ?? crops[0].name;

  return (
    <div className="space-y-3">
      {crops.map((crop) => {
        const expanded = activeCrop === crop.name;
        return (
          <section key={crop.name} className="overflow-hidden rounded-2xl border border-emerald-100 bg-white/90 shadow-sm">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpandedCrop(expanded ? '' : crop.name)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-emerald-50/70"
            >
              <span>
                <span className="block text-lg font-bold text-gray-900">{crop.name}</span>
                <span className="mt-1 block text-sm text-gray-500">{crop.markets.length} {crop.markets.length === 1 ? 'market' : 'markets'} reporting today</span>
              </span>
              <ChevronDown className={`shrink-0 text-emerald-700 transition-transform ${expanded ? 'rotate-180' : ''}`} />
            </button>

            {expanded && (
              <div className="divide-y divide-gray-100 border-t border-emerald-100">
                {crop.markets.map(({ marketName, entries }) => (
                  <div key={marketName} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin size={17} className="shrink-0 text-emerald-600" />
                      <span className="font-semibold">{marketName}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 sm:justify-end">
                      {entries.map((entry, index) => (
                        <span key={entry.id ?? `${marketName}-${index}`} className="rounded-xl bg-emerald-50 px-3 py-2 font-bold text-emerald-800">
                          RWF {Number(entry.price || 0).toLocaleString()} <span className="text-xs font-medium text-emerald-700">/kg</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
