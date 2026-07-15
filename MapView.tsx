"use client";

import Map, { Marker, Popup } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useState } from "react";

export type MapPin = {
  id: string;
  title: string;
  discountLabel: string;
  latitude: number;
  longitude: number;
};

/**
 * Mapa dividido tipo Airbnb: pines con precio/beneficio, popup de
 * preview al hacer clic. Requiere NEXT_PUBLIC_MAPBOX_TOKEN en el entorno.
 */
export function MapView({ pins, center }: { pins: MapPin[]; center: { lat: number; lng: number } }) {
  const [active, setActive] = useState<MapPin | null>(null);

  return (
    <Map
      mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
      initialViewState={{ latitude: center.lat, longitude: center.lng, zoom: 12.5 }}
      style={{ width: "100%", height: "100%" }}
      mapStyle="mapbox://styles/mapbox/light-v11"
    >
      {pins.map((pin) => (
        <Marker
          key={pin.id}
          latitude={pin.latitude}
          longitude={pin.longitude}
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            setActive(pin);
          }}
        >
          <button className="rounded-full border border-border bg-white px-2.5 py-1 font-mono text-xs font-semibold shadow-card hover:scale-105 hover:shadow-card-hover">
            {pin.discountLabel}
          </button>
        </Marker>
      ))}

      {active && (
        <Popup
          latitude={active.latitude}
          longitude={active.longitude}
          onClose={() => setActive(null)}
          closeOnClick={false}
        >
          <a href={`/promo/${active.id}`} className="text-sm font-medium text-ink">
            {active.title}
          </a>
        </Popup>
      )}
    </Map>
  );
}
