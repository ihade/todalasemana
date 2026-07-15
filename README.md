# BeneficioLocal

Marketplace de promociones, descuentos y beneficios geolocalizados de comercios locales, con experiencia de descubrimiento inspirada en Airbnb.

Este repositorio es un **scaffold funcional** (no un proyecto terminado): incluye el modelo de datos completo, tokens de diseño, componentes clave y pantallas principales con datos de ejemplo, más la lógica de negocio central de los endpoints más sensibles (creación de promoción con validación de membresía, moderación, votación, webhook de PayPal).

Para la especificación completa de arquitectura, flujos, reglas de negocio, endpoints y estrategia de producto, ver **`ARQUITECTURA_Y_ESPECIFICACION.md`** en la raíz.

## Puesta en marcha

```bash
npm install
cp .env.example .env        # completa tus credenciales reales
npx prisma migrate dev      # crea las tablas a partir de prisma/schema.prisma
npm run dev                 # http://localhost:3000
```

Requisitos: Node 18+, PostgreSQL 14+ (idealmente con extensión PostGIS habilitada para consultas geoespaciales a escala), Redis (para rate limiting y colas cuando se implementen).

## Estructura

```
app/
  page.tsx                       → Home / Explorar (feed + secciones)
  FiltersBarClient.tsx           → filtros + toggle de mapa (client component)
  promo/[id]/page.tsx            → detalle de promoción
  business/dashboard/page.tsx    → panel del comercio (KPIs + gestión)
  admin/page.tsx                 → panel admin (cola de moderación)
  api/
    promotions/route.ts                     → GET feed público (filtros/orden/geo)
    promotions/create/route.ts              → POST crear promoción (valida membresía)
    promotions/[id]/vote/route.ts           → POST votar
    admin/promotions/[id]/moderate/route.ts → POST aprobar/rechazar
    webhooks/paypal/route.ts                → sincroniza membresías/pagos

components/
  Navbar.tsx, CategoryNav.tsx, FiltersBar.tsx, MapView.tsx,
  PromoCard.tsx, CountdownRing.tsx, VoteWidget.tsx

lib/
  prisma.ts   → cliente Prisma singleton
  auth.ts     → hashing, JWT, helpers de autorización por rol/ownership

prisma/
  schema.prisma  → modelo de datos completo (usuarios, comercios,
                    sucursales, membresías, pagos, promociones,
                    taxonomía, votos, favoritos, reportes, auditoría)
```

## Qué falta para producción (siguiente etapa)

- Integración real de PayPal Subscriptions (creación de plan/checkout) y verificación de firma del webhook.
- Autenticación completa (registro, login, refresh, recuperación de contraseña) usando `lib/auth.ts` como base.
- Subida de imágenes vía URL pre-firmada (S3/R2) + optimización con Sharp.
- Jobs programados (BullMQ): expiración de promociones, pausa por membresía vencida, recordatorios de vencimiento, notificaciones push.
- Búsqueda avanzada (Meilisearch) para reemplazar el `orderBy` simple del feed cuando el catálogo crezca.
- Tests (Vitest/Playwright) y pipeline de CI/CD (GitHub Actions).
