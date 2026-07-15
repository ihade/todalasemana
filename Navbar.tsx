"use client";

import { Search, MapPin, Heart, User, Menu } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const [query, setQuery] = useState("");

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 md:px-8">
        {/* Marca */}
        <a href="/" className="flex items-center gap-2 shrink-0">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500 font-display text-lg font-bold text-white">
            B
          </span>
          <span className="hidden font-display text-lg font-semibold sm:block">
            Beneficio<span className="text-brand-500">Local</span>
          </span>
        </a>

        {/* Buscador tipo pill (estilo Airbnb) */}
        <div className="flex flex-1 items-center justify-center">
          <div className="flex w-full max-w-xl items-center gap-3 rounded-full border border-border bg-surface px-4 py-2 shadow-card transition hover:shadow-card-hover">
            <Search className="h-4 w-4 shrink-0 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca cafés, spas, 2x1, cine..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
            <span className="hidden items-center gap-1 border-l border-border pl-3 text-sm text-muted sm:flex">
              <MapPin className="h-4 w-4" />
              Zapopan
            </span>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="/business/registro"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-ink hover:bg-surface-soft md:block"
          >
            Publica tu comercio
          </a>
          <button
            aria-label="Favoritos"
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface-soft"
          >
            <Heart className="h-5 w-5" />
          </button>
          <button className="flex items-center gap-2 rounded-full border border-border py-1.5 pl-3 pr-1.5 hover:shadow-card">
            <Menu className="h-4 w-4" />
            <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-white">
              <User className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
