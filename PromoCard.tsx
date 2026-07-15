"use client";

import { Heart, Star, Zap } from "lucide-react";
import { useState } from "react";
import { CountdownRing } from "./CountdownRing";
import clsx from "clsx";

export type PromoCardData = {
  id: string;
  title: string;
  businessName: string;
  imageUrl: string;
  discountLabel: string;
  distanceKm: number;
  votesAverage: number;
  votesCount: number;
  kind: "NORMAL" | "FEATURED" | "FLASH";
  flashEndsAt?: string;
  validUntilLabel: string; // ej. "Vigente hasta hoy 22:00"
};

export function PromoCard({ promo }: { promo: PromoCardData }) {
  const [saved, setSaved] = useState(false);

  return (
    <a
      href={`/promo/${promo.id}`}
      className="group block cursor-pointer"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-card bg-surface-soft">
        <img
          src={promo.imageUrl}
          alt={promo.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]"
        />

        {/* Gradiente inferior para legibilidad de badges */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent" />

        {/* Botón guardar */}
        <button
          onClick={(e) => {
            e.preventDefault();
            setSaved((v) => !v);
          }}
          aria-label="Guardar promoción"
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-black/20 backdrop-blur-sm transition hover:bg-black/30"
        >
          <Heart className={clsx("h-4.5 w-4.5 transition", saved ? "fill-flash text-flash" : "text-white")} />
        </button>

        {/* Badge de tipo */}
        {promo.kind === "FLASH" && (
          <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-flash px-2.5 py-1 text-xs font-semibold text-white">
            <Zap className="h-3 w-3 fill-white" />
            Flash
          </div>
        )}
        {promo.kind === "FEATURED" && (
          <div className="absolute left-3 top-3 rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white">
            Destacada
          </div>
        )}

        {/* Descuento */}
        <div className="absolute bottom-3 left-3 rounded-full bg-success px-2.5 py-1 font-mono text-xs font-semibold text-white">
          {promo.discountLabel}
        </div>

        {/* Countdown para flash */}
        {promo.kind === "FLASH" && promo.flashEndsAt && (
          <div className="absolute bottom-3 right-3">
            <CountdownRing endsAt={promo.flashEndsAt} size={40} />
          </div>
        )}
      </div>

      <div className="mt-2.5 flex flex-col gap-0.5">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-1 font-medium text-ink">{promo.title}</p>
          <span className="flex shrink-0 items-center gap-1 text-sm">
            <Star className="h-3.5 w-3.5 fill-ink text-ink" />
            {promo.votesAverage.toFixed(1)}
          </span>
        </div>
        <p className="line-clamp-1 text-sm text-muted">{promo.businessName}</p>
        <p className="text-sm text-muted">
          {promo.distanceKm.toFixed(1)} km · {promo.validUntilLabel}
        </p>
      </div>
    </a>
  );
}
