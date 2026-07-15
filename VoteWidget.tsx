"use client";

import { useState } from "react";
import { Star, ThumbsUp } from "lucide-react";
import clsx from "clsx";

export function VoteWidget({
  promotionId,
  averageStars,
  votesCount,
}: {
  promotionId: string;
  averageStars: number;
  votesCount: number;
}) {
  const [myStars, setMyStars] = useState<number | null>(null);
  const [helpful, setHelpful] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submitVote(stars: number) {
    setMyStars(stars);
    setSubmitting(true);
    try {
      await fetch(`/api/promotions/${promotionId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stars, helpful }),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-card border border-border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Star className="h-4 w-4 fill-ink text-ink" />
          <span className="font-medium">{averageStars.toFixed(1)}</span>
          <span className="text-sm text-muted">({votesCount} votos)</span>
        </div>
        <button
          onClick={() => setHelpful((v) => !v)}
          className={clsx(
            "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
            helpful ? "border-brand-500 bg-brand-50 text-brand-600" : "border-border text-ink hover:border-ink"
          )}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
          Útil
        </button>
      </div>

      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            disabled={submitting}
            onClick={() => submitVote(n)}
            aria-label={`Calificar con ${n} estrellas`}
            className="p-0.5"
          >
            <Star
              className={clsx(
                "h-6 w-6 transition",
                myStars && n <= myStars ? "fill-flash text-flash" : "text-border hover:text-ink"
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
