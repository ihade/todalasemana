"use client";

import { useEffect, useState } from "react";

/**
 * Elemento de firma visual de la plataforma: un anillo de progreso que
 * comunica, de un vistazo, cuánto tiempo queda de una promoción flash.
 * Se usa en tarjetas y en el detalle de promoción.
 */
export function CountdownRing({
  endsAt,
  size = 44,
}: {
  endsAt: string | Date;
  size?: number;
}) {
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, new Date(endsAt).getTime() - Date.now())
  );
  const [totalMs] = useState<number>(remainingMs);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingMs(Math.max(0, new Date(endsAt).getTime() - Date.now()));
    }, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  const pct = totalMs > 0 ? remainingMs / totalMs : 0;
  const radius = size / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct);

  const totalMinutes = Math.floor(remainingMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const label = remainingMs <= 0 ? "Vencida" : hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  return (
    <div className="relative flex items-center gap-1.5" role="timer" aria-label={`Tiempo restante: ${label}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="3"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#FF5A3C"
          strokeWidth="3"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
      </svg>
      <span className="font-mono text-[11px] font-semibold text-white drop-shadow">{label}</span>
    </div>
  );
}
