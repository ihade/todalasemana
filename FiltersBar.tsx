"use client";

import { useState } from "react";
import { SlidersHorizontal, MapPinned, ChevronDown } from "lucide-react";
import clsx from "clsx";

const SORT_OPTIONS = [
  { value: "relevance", label: "Relevancia" },
  { value: "top_rated", label: "Más votadas" },
  { value: "newest", label: "Más recientes" },
  { value: "nearest", label: "Más cercanas" },
  { value: "best_discount", label: "Mejor descuento" },
  { value: "urgent", label: "Más urgentes" },
];

export function FiltersBar({
  onToggleMap,
  showingMap,
}: {
  onToggleMap?: () => void;
  showingMap?: boolean;
}) {
  const [sort, setSort] = useState("relevance");
  const [sortOpen, setSortOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  return (
    <div className="sticky top-[133px] z-30 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3 backdrop-blur md:px-8">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFiltersOpen((v) => !v)}
          className="flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm font-medium hover:border-ink"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filtros
        </button>

        {["Vigente hoy", "Flash", "Envío gratis", "2x1"].map((chip) => (
          <button
            key={chip}
            className="hidden rounded-full border border-border px-3.5 py-1.5 text-sm text-ink hover:border-ink sm:block"
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative">
          <button
            onClick={() => setSortOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm font-medium hover:border-ink"
          >
            {SORT_OPTIONS.find((o) => o.value === sort)?.label}
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          {sortOpen && (
            <ul className="absolute right-0 top-full z-10 mt-2 w-48 overflow-hidden rounded-card border border-border bg-surface shadow-card-hover">
              {SORT_OPTIONS.map((o) => (
                <li key={o.value}>
                  <button
                    onClick={() => {
                      setSort(o.value);
                      setSortOpen(false);
                    }}
                    className={clsx(
                      "block w-full px-4 py-2.5 text-left text-sm hover:bg-surface-soft",
                      sort === o.value && "font-semibold text-brand-600"
                    )}
                  >
                    {o.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          onClick={onToggleMap}
          className="flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-sm font-medium text-white"
        >
          <MapPinned className="h-3.5 w-3.5" />
          {showingMap ? "Ver lista" : "Ver mapa"}
        </button>
      </div>
    </div>
  );
}
