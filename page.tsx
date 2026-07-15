import { CategoryNav } from "@/components/CategoryNav";
import { FiltersBarClient } from "./FiltersBarClient";
import { PromoCard, PromoCardData } from "@/components/PromoCard";

// En producción: fetch a /api/promotions con geolocalización del usuario
// (SSR/ISR). Aquí se ilustra la estructura con datos de ejemplo.
async function getFeed(): Promise<{
  today: PromoCardData[];
  nearby: PromoCardData[];
  featured: PromoCardData[];
}> {
  const sample: PromoCardData = {
    id: "demo-1",
    title: "2x1 en pizzas artesanales todo el día",
    businessName: "Horno de Barrio",
    imageUrl: "https://images.unsplash.com/photo-1548365328-9f547fb0953b?w=800",
    discountLabel: "2x1",
    distanceKm: 1.2,
    votesAverage: 4.7,
    votesCount: 128,
    kind: "FLASH",
    flashEndsAt: new Date(Date.now() + 1000 * 60 * 95).toISOString(),
    validUntilLabel: "Vigente hasta hoy 22:00",
  };
  const list = Array.from({ length: 8 }).map((_, i) => ({
    ...sample,
    id: `demo-${i}`,
    kind: i % 3 === 0 ? "FLASH" : i % 3 === 1 ? "FEATURED" : "NORMAL",
  })) as PromoCardData[];

  return { today: list, nearby: list, featured: list };
}

export default async function HomePage() {
  const { today, nearby, featured } = await getFeed();

  return (
    <div>
      <CategoryNav />
      <FiltersBarClient />

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <FeedSection title="Hoy cerca de ti" subtitle="Promociones vigentes ahora mismo" items={today} />
        <FeedSection title="Destacadas" subtitle="Seleccionadas por su alto engagement" items={featured} />
        <FeedSection title="Cerca de ti" subtitle="A menos de 3 km de tu ubicación" items={nearby} />
      </div>
    </div>
  );
}

function FeedSection({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle: string;
  items: PromoCardData[];
}) {
  return (
    <section className="mb-10">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="text-sm text-muted">{subtitle}</p>
        </div>
        <a href="#" className="text-sm font-medium text-ink underline underline-offset-4">
          Ver todas
        </a>
      </div>
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((promo) => (
          <PromoCard key={promo.id} promo={promo} />
        ))}
      </div>
    </section>
  );
}
