"use client";

import { useState } from "react";
import { FiltersBar } from "@/components/FiltersBar";
import { MapView } from "@/components/MapView";

export function FiltersBarClient() {
  const [showMap, setShowMap] = useState(false);

  return (
    <>
      <FiltersBar showingMap={showMap} onToggleMap={() => setShowMap((v) => !v)} />
      {showMap && (
        <div className="h-[420px] w-full border-b border-border">
          <MapView
            center={{ lat: 20.7167, lng: -103.4 }}
            pins={[
              { id: "demo-1", title: "2x1 en pizzas artesanales", discountLabel: "2x1", latitude: 20.7167, longitude: -103.4 },
              { id: "demo-2", title: "30% off en corte y barba", discountLabel: "-30%", latitude: 20.72, longitude: -103.41 },
            ]}
          />
        </div>
      )}
    </>
  );
}
