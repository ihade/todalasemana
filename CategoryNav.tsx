"use client";

import { useState } from "react";
import { UtensilsCrossed, PartyPopper, Baby, HeartPulse, Sparkles } from "lucide-react";
import clsx from "clsx";

const CATEGORIES = [
  { slug: "alimentos-bebidas", label: "Alimentos y bebidas", icon: UtensilsCrossed, tint: "bg-category-food" },
  { slug: "ocio-diversion", label: "Ocio y diversión", icon: PartyPopper, tint: "bg-category-leisure" },
  { slug: "ninos", label: "Niños", icon: Baby, tint: "bg-category-kids" },
  { slug: "salud-bienestar", label: "Salud y bienestar", icon: HeartPulse, tint: "bg-category-health" },
  { slug: "otros", label: "Otros", icon: Sparkles, tint: "bg-category-other" },
];

const WEEKDAYS = ["Hoy", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export function CategoryNav() {
  const [active, setActive] = useState<string>("alimentos-bebidas");
  const [day, setDay] = useState<string>("Hoy");

  return (
    <div className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 md:px-8">
        {/* Categorías */}
        <div className="scrollbar-hidden flex gap-3 overflow-x-auto">
          {CATEGORIES.map(({ slug, label, icon: Icon, tint }) => (
            <button
              key={slug}
              onClick={() => setActive(slug)}
              className={clsx(
                "flex shrink-0 flex-col items-center gap-1.5 border-b-2 pb-2 pt-1 transition",
                active === slug
                  ? "border-ink text-ink"
                  : "border-transparent text-muted hover:text-ink"
              )}
            >
              <span className={clsx("grid h-9 w-9 place-items-center rounded-full", tint)}>
                <Icon className="h-4.5 w-4.5" />
              </span>
              <span className="whitespace-nowrap text-xs font-medium">{label}</span>
            </button>
          ))}
        </div>

        {/* Días de la semana */}
        <div className="scrollbar-hidden flex gap-2 overflow-x-auto">
          {WEEKDAYS.map((d) => (
            <button
              key={d}
              onClick={() => setDay(d)}
              className={clsx(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                day === d
                  ? "border-ink bg-ink text-white"
                  : "border-border text-ink hover:border-ink"
              )}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
