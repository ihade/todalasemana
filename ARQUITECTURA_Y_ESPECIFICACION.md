# BeneficioLocal — Marketplace de Promociones Geolocalizadas
### Especificación técnica y de producto completa

> Plataforma tipo Airbnb para descubrir promociones, descuentos, cortesías y beneficios de comercios locales, con publicación mediante membresía paga y aprobación editorial.

---

## 1. Resumen ejecutivo

**Producto:** marketplace bilateral (comercios ⇄ clientes) donde el comercio paga una membresía para publicar promociones ilimitadas, y el cliente explora, filtra, guarda, comparte y vota promociones geolocalizadas, con una capa administrativa de moderación y control total.

**Diferenciadores de producto:**
- Descubrimiento visual estilo Airbnb (tarjetas grandes, mapa dividido, filtros pill).
- Promociones **flash** con temporizador y geocerca para incentivar tráfico en horas valle.
- Votación y ranking social de promociones (no solo "me gusta", sino relevancia real).
- Moderación editorial obligatoria antes de publicar (control de calidad y confianza).
- Modelo de monetización recurrente vía membresías (no comisión por transacción, lo que baja la fricción de adopción para comercios).

---

## 2. Arquitectura del sistema

### 2.1 Vista de alto nivel

```
┌──────────────────────────────────────────────────────────────────────┐
│                         CLIENTES (Web / Mobile Web)                   │
│        Next.js 14 (App Router) · React Server Components · PWA        │
└───────────────────────────────┬────────────────────────────────────┘
                                 │ HTTPS / REST + WebSocket (notif.)
┌───────────────────────────────▼────────────────────────────────────┐
│                         API GATEWAY (Next.js Route Handlers /        │
│                         Node.js + Express en microservicio aparte)   │
│   Auth · Rate limiting · Validación (Zod) · Orquestación de dominio   │
└───┬───────────┬───────────┬───────────┬───────────┬─────────────┬───┘
    │           │           │           │           │             │
┌───▼───┐   ┌───▼────┐  ┌───▼─────┐ ┌───▼──────┐ ┌──▼────────┐ ┌──▼────┐
│ Auth  │   │ Promos │  │ Pagos   │ │ Geo/     │ │ Moderación│ │ Notif.│
│ Svc   │   │ Svc    │  │ (PayPal)│ │ Búsqueda │ │ Svc       │ │ Svc   │
└───┬───┘   └───┬────┘  └───┬─────┘ └───┬──────┘ └──┬────────┘ └──┬────┘
    │           │           │           │           │             │
    └───────────┴─────┬─────┴───────────┴───────────┴─────────────┘
                       │
         ┌─────────────▼──────────────┐      ┌────────────────────┐
         │ PostgreSQL (RDS/Cloud SQL)  │      │  Redis (cache,      │
         │ + PostGIS (geoconsultas)    │      │  rate-limit, colas) │
         └─────────────┬───────────────┘      └─────────┬──────────┘
                       │                                 │
         ┌─────────────▼──────────────┐      ┌───────────▼──────────┐
         │ Elasticsearch / Meilisearch │      │  BullMQ (jobs: expirar│
         │ (búsqueda full-text + geo)  │      │  promos, notif, cron) │
         └──────────────────────────────┘      └───────────────────────┘

         ┌──────────────────────────────┐
         │ Object Storage (S3 / R2)      │  → imágenes optimizadas (CDN)
         └──────────────────────────────┘
```

### 2.2 Stack recomendado (production-ready)

| Capa | Tecnología | Justificación |
|---|---|---|
| Frontend | **Next.js 14 (App Router) + TypeScript + Tailwind CSS** | SSR/ISR para SEO de promociones, RSC para performance, ecosistema maduro |
| UI State | **Zustand** (cliente) + **TanStack Query** (server-state/cache) | Filtros complejos y sincronización de datos sin recargar |
| Mapas | **Mapbox GL JS** (o Google Maps si se requiere Places API) | Mapa dividido tipo Airbnb, clustering de pines, geocercas |
| Backend | **Node.js + Express/Fastify** (o Route Handlers de Next para MVP) | API REST modular, fácil de escalar a microservicios |
| Base de datos | **PostgreSQL + extensión PostGIS** | Relacional + consultas geoespaciales nativas (radio, distancia) |
| ORM | **Prisma** | Migraciones tipadas, DX alta, buen soporte Postgres |
| Cache/Colas | **Redis + BullMQ** | Cache de feed, rate limiting, jobs (expiración, notificaciones, recordatorios) |
| Búsqueda | **Meilisearch** (o Elasticsearch a escala) | Búsqueda tipo-mientras-escribes, filtros por facetas |
| Autenticación | **NextAuth/Auth.js** + JWT + refresh tokens, roles (RBAC) | SSO opcional (Google), sesiones seguras |
| Pagos | **PayPal Subscriptions API + Webhooks** | Membresías recurrentes, confirmación automática |
| Imágenes | **S3/Cloudflare R2 + Sharp (server) + Cloudflare Images/CDN** | Subida segura, optimización automática (WebP/AVIF) |
| Notificaciones | **Web Push + Email (Resend/SendGrid) + WhatsApp Cloud API** | Reactivación y conversión |
| Observabilidad | **Sentry + Grafana/Prometheus + Logtail** | Errores, métricas de negocio y performance |
| Infraestructura | **Vercel (frontend) + Fly.io/Railway/AWS ECS (backend) + Neon/RDS (DB)** | Escalable, CI/CD simple, edge cache |
| CI/CD | **GitHub Actions** | Test → build → deploy automatizado, migraciones seguras |

### 2.3 Principios de arquitectura

- **Modular por dominio** (auth, comercios, promociones, pagos, geo, moderación, notificaciones) para poder extraer microservicios cuando el tráfico lo justifique.
- **CQRS ligero en el feed**: escritura normalizada en Postgres; lectura del feed servida desde una vista materializada / Meilisearch para performance a escala.
- **Multi-tenant lógico**: un comercio puede tener múltiples sucursales; todo dato de negocio cuelga de `business_id`.
- **Feature flags** (ej. con GrowthBook) para probar reglas de promociones flash, algoritmos de ranking, etc. sin releases.
- **Seguridad por diseño**: RBAC + row-level checks en cada endpoint, validación de esquemas (Zod) en cliente y servidor, sanitización de uploads, firma de URLs de imágenes.

---

## 3. Modelo de datos (resumen relacional)

Ver `prisma/schema.prisma` para el modelo completo y ejecutable. Entidades principales:

- **User** (cliente o admin) — auth, favoritos, votos.
- **Business** — perfil fiscal/comercial del comercio.
- **Branch** — sucursales del comercio (N:1 con Business).
- **Membership / Subscription** — estado de membresía, ligado a PayPal.
- **Payment** — historial de pagos/facturación.
- **Promotion** — la publicación central.
- **Category / Subcategory** — taxonomía administrable.
- **BenefitType** — catálogo de tipos de beneficio.
- **PromotionBranch** — tabla puente (una promo puede aplicar a N sucursales).
- **PromotionSchedule** — días/horarios de vigencia.
- **Vote** — calificación + "útil".
- **Favorite** — guardados del cliente.
- **ModerationLog / AuditLog** — trazabilidad de aprobaciones/cambios.
- **Report** — reportes de contenido sospechoso.
- **Notification** — notificaciones por usuario/comercio.

### Diagrama entidad-relación (simplificado)

```
User ──< Favorite >── Promotion ──< Vote >── User
                         │  │
                         │  └──< PromotionSchedule
                         │
Business ─┬─< Branch ─┬─< PromotionBranch >─ Promotion
          │           │
          ├─< Membership ─< Payment
          ├─< Promotion (owner)
          └─< AuditLog / Report

Category ─< Subcategory ─< Promotion
BenefitType ─< Promotion
Admin(User role=ADMIN) ─< ModerationLog
```

---

## 4. Flujos de usuario

### 4.1 Flujo del Comercio

1. **Registro** → formulario de cuenta (email/password u OAuth) → verificación de correo.
2. **Onboarding fiscal/comercial** → captura de razón social, RFC, domicilio fiscal, giro, logo, coordenadas principales. Estado inicial: `PENDING_PROFILE`.
3. **Selección de membresía** (mensual/anual) → checkout PayPal → webhook `BILLING.SUBSCRIPTION.ACTIVATED` cambia estado a `ACTIVE` y desbloquea "Publicar promoción".
   - Si el pago falla o se cancela → estado `PAST_DUE`/`CANCELLED`, se bloquea publicación (las promos activas existentes pasan a `PAUSED` tras periodo de gracia de 3 días).
4. **Alta de sucursales** (opcional, ilimitadas).
5. **Creación de promoción** → wizard de 5 pasos (Básico → Beneficio → Vigencia/Sucursales → Multimedia → Revisión) → estado `PENDING_REVIEW`.
6. **Moderación**: el admin aprueba/rechaza. Si se aprueba → `PUBLISHED`; si se rechaza → `REJECTED` con motivo editable y reenvío.
7. **Gestión continua**: editar, pausar, duplicar, ver métricas (vistas, guardados, votos, clics a WhatsApp), recibir notificaciones de vencimiento (T-3 días) y de nuevas interacciones.

### 4.2 Flujo del Cliente

1. Entra a la Home → detecta ubicación (o la pide) → ve automáticamente: promos de hoy, cercanas, destacadas, más votadas, por categoría.
2. Explora por categoría/subcategoría, día de la semana, o busca por texto.
3. Filtra (vigencia, cercanía, horario, rating, tipo de beneficio, comercio) y ordena (relevancia, votos, recientes, cercanía, mejor descuento, urgencia).
4. Abre el **detalle de promoción** → ve galería, descripción, horarios, sucursales, mapa, promos similares/cercanas.
5. Acciones: **Guardar**, **Compartir**, **Votar**, **Ir a WhatsApp** (deep link con mensaje prellenado y tracking del clic como conversión).
6. Puede registrarse para: guardar favoritos entre dispositivos, recibir alertas de nuevas promos cercanas o de comercios seguidos.

### 4.3 Flujo del Administrador

1. Cola de **moderación** (FIFO o priorizada por antigüedad/comercio nuevo) → aprobar/rechazar con motivo estandarizado.
2. Gestión de **comercios**: activar, suspender, ver historial de pagos, forzar reactivación.
3. Gestión de **reportes**: promociones marcadas por usuarios como engañosas/vencidas/ofensivas → revisión con SLA.
4. Configuración de **taxonomía** (categorías/subcategorías/tipos de beneficio) sin requerir deploy.
5. **Analítica global**: comercios activos, MRR, promociones publicadas por categoría, tasa de aprobación, engagement.
6. **Campañas y banners** destacados en Home (rotación editorial, patrocinados).
7. **Reglas de promociones flash/geolocalizadas**: radio por defecto, franjas horarias válidas, límite de flash simultáneos por comercio.

---

## 5. Pantallas principales (estructura UX/UI)

| Pantalla | Estructura clave |
|---|---|
| **Home / Explorar** | Barra de búsqueda + pills de categoría · carrusel "Hoy cerca de ti" · secciones por categoría · toggle Lista/Mapa (split view en desktop) · barra de filtros sticky |
| **Resultados + Mapa** | Panel izquierdo: grid de tarjetas con scroll infinito · panel derecho: mapa con pines clusterizados y preview on-hover · filtros persistentes en URL (compartibles) |
| **Detalle de promoción** | Galería tipo carrusel (1–5 fotos) · header con comercio/rating/distancia · bloque de beneficio destacado · tabs: Descripción / Horarios y sucursales / Ubicación (mapa) · CTA fijo inferior en móvil (WhatsApp + Guardar) · sección "Promos similares" y "Cerca de ti" |
| **Perfil de comercio** | Cover + logo · info de contacto · listado de sucursales con mapa · grid de promociones activas del comercio |
| **Onboarding de comercio** | Wizard multi-step con barra de progreso, autoguardado, validación en vivo (RFC, CP) |
| **Checkout de membresía** | Comparativo de planes · botón PayPal · estado de la suscripción en tiempo real |
| **Dashboard de comercio** | KPIs (vistas, guardados, votos, clics WhatsApp, conversión) · tabla de promociones con filtros/estado · accesos rápidos: nueva promo, duplicar, pausar |
| **Editor de promoción** | Mismo wizard del alta, con vista previa en vivo (tarjeta + detalle) antes de enviar a revisión |
| **Panel de administrador** | Sidebar con: Moderación (badge de pendientes) · Comercios · Pagos · Reportes · Taxonomía · Banners · Analítica · Configuración |

---

## 6. Reglas de negocio

### Membresía y publicación
- Un comercio **no puede publicar** promociones si su membresía no está en estado `ACTIVE`.
- Al vencer la membresía, las promociones **no se eliminan**: pasan a `PAUSED` automáticamente y se reactivan al regularizar el pago.
- Periodo de gracia de 72h tras un pago fallido antes de pausar contenido.
- Un plan puede definir un tope de sucursales incluidas; sucursales extra son add-on.

### Publicación y moderación
- Toda promoción nueva o editada de forma sustancial (precio, vigencia, beneficio) vuelve a `PENDING_REVIEW`.
- Ediciones menores (typos en descripción, imágenes adicionales) pueden auto-aprobarse según regla configurable.
- Una promoción rechazada debe incluir motivo; el comercio puede corregir y reenviar sin perder métricas previas.
- SLA de moderación objetivo: 4 horas hábiles.

### Vigencia y expiración
- Promoción vence automáticamente (job programado) al llegar a `fecha_fin` o agotar `cupo_limitado`.
- Una promoción **flash** requiere: ventana horaria ≤ X horas (config admin), y se muestra con temporizador (countdown) y prioridad en el feed dentro de su radio geográfico.
- No se permite traslape de más de N promociones flash simultáneas por el mismo comercio (evita spam).

### Geolocalización
- El feed "cerca de ti" usa radio dinámico: 2 km en zonas urbanas densas, hasta 15 km si hay pocos resultados (fallback progresivo).
- Las promociones geolocalizadas de baja afluencia solo se muestran a usuarios dentro del radio definido y en la franja horaria configurada.

### Votaciones
- Un usuario puede votar **una vez por promoción** (editable dentro de 24h).
- Voto requiere sesión iniciada y verificación anti-fraude (rate limit + heurística de patrones: mismo IP/dispositivo votando en masa se marca para revisión).
- El promedio visible solo se actualiza con votos no marcados como sospechosos.

### Moderación de contenido
- Imágenes pasan por validación automática de tamaño/formato y opcionalmente moderación de contenido (API de terceros) antes de publicarse.
- Reportes de usuarios generan un `Report` con motivo; 3+ reportes válidos pausan la promo automáticamente hasta revisión manual.

---

## 7. API — Endpoints principales (REST)

```
AUTH
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout

COMERCIOS
POST   /api/businesses                     (registro de comercio)
GET    /api/businesses/:id
PATCH  /api/businesses/:id
POST   /api/businesses/:id/branches
GET    /api/businesses/:id/branches
PATCH  /api/branches/:id
DELETE /api/branches/:id

MEMBRESÍAS Y PAGOS
GET    /api/plans
POST   /api/memberships/checkout           (crea suscripción PayPal, retorna approval link)
POST   /api/webhooks/paypal                (webhook: activa/cancela/renueva)
GET    /api/businesses/:id/payments        (historial)

PROMOCIONES
POST   /api/promotions                     (crea en estado PENDING_REVIEW)
GET    /api/promotions                     (feed público: filtros, geo, orden, paginación)
GET    /api/promotions/:id
PATCH  /api/promotions/:id
DELETE /api/promotions/:id
POST   /api/promotions/:id/duplicate
POST   /api/promotions/:id/pause
POST   /api/promotions/:id/publish-request
GET    /api/promotions/:id/similar
GET    /api/promotions/:id/nearby

VOTOS Y FAVORITOS
POST   /api/promotions/:id/vote
POST   /api/promotions/:id/favorite
DELETE /api/promotions/:id/favorite
POST   /api/promotions/:id/report
POST   /api/promotions/:id/click-whatsapp  (tracking de conversión)

TAXONOMÍA
GET    /api/categories
GET    /api/categories/:id/subcategories
GET    /api/benefit-types

ADMIN
GET    /api/admin/moderation-queue
POST   /api/admin/promotions/:id/approve
POST   /api/admin/promotions/:id/reject
GET    /api/admin/businesses
POST   /api/admin/businesses/:id/suspend
GET    /api/admin/reports
GET    /api/admin/analytics/overview
POST   /api/admin/banners

MEDIA
POST   /api/uploads/presigned-url          (subida directa segura a S3/R2)
```

Todos los endpoints de escritura requieren JWT válido + verificación de rol/ownership (`business_id` del token debe coincidir con el recurso, salvo rol `ADMIN`).

---

## 8. Seguridad y buenas prácticas

- Contraseñas con **Argon2id**; tokens JWT de corta duración + refresh rotativo httpOnly/secure.
- Rate limiting por IP/usuario en endpoints sensibles (login, votos, reportes) vía Redis.
- Validación de esquema (Zod) en el borde de cada endpoint; nunca confiar en el cliente.
- Subida de imágenes: URLs pre-firmadas, validación de MIME real (magic bytes), límite de tamaño, reescritura a WebP/AVIF, strip de EXIF (privacidad de geolocalización de la foto).
- Protección CSRF en formularios con cookies, CORS restringido a dominios propios.
- Auditoría: toda acción de moderación/edición sensible se registra en `AuditLog` (quién, cuándo, qué cambió).
- Cumplimiento de datos fiscales (RFC) y personales conforme a LFPDPPP (México): aviso de privacidad, consentimiento explícito, derecho ARCO.
- Backups automáticos de base de datos + réplica de solo lectura para analítica pesada (no impacta el feed en producción).

---

## 9. Mejoras propuestas para maximizar adopción, conversión y escalabilidad

### Monetización adicional
- **Boost/Destacado pagado**: comercios con membresía activa pueden pagar un extra para aparecer en el carrusel principal por X días (sin depender de aprobación editorial adicional, solo de posición).
- **Planes por volumen de sucursales** (Starter / Growth / Enterprise) con métricas avanzadas y soporte prioritario en planes altos.
- **Marketplace de banners** para marcas (no solo comercios locales) en fechas clave (Buen Fin, Día del Niño).

### Conversión y retención del cliente
- **Racha de exploración / gamificación ligera**: insignias por visitar comercios reales (check-in geolocalizado al llegar), desbloqueando cupones exclusivos — convierte descubrimiento en visita física verificable.
- **Alertas inteligentes**: "una promoción que guardaste vence en 2 horas" o "nueva promo flash a 500m de ti" vía push.
- **Modo "Sorpréndeme"**: shuffle de una promoción aleatoria cercana y vigente, reduce la fricción de decisión (similar al "I'm feeling lucky").
- **Listas colaborativas**: compartir una colección de favoritos con amigos/familia (útil para planear salidas).

### Para comercios
- **Panel de insights comparativo**: cómo se compara su promo vs. el promedio de su categoría/zona (benchmark anónimo) — incentiva mejores publicaciones.
- **Sugerencias automáticas de horario flash** basadas en patrones de baja afluencia detectados por clics a WhatsApp histórico.
- **Plantillas de promoción** por giro comercial para reducir la fricción de creación (ej. plantilla "Hora feliz" ya preconfigurada).

### Geolocalización y gamificación
- **Geocercas dinámicas con notificación push** al entrar a una zona con promos flash activas (opt-in).
- **Mapa de calor de demanda** para que el admin/comercio entienda dónde hay más búsquedas sin oferta suficiente (oportunidad de negocio para reclutar comercios).

### Escalabilidad técnica
- Migrar el feed de lectura a una vista materializada / Meilisearch conforme crezca el catálogo, desacoplando de Postgres transaccional.
- Particionar `PromotionView`/eventos de analítica por fecha (tabla de hechos) para no degradar la tabla principal.
- CDN + cache Edge (ISR de Next.js) para las páginas de detalle de promoción (alto tráfico, contenido cambia poco).
- Introducir un servicio de recomendación (colaborativo simple: "usuarios que guardaron esto también vieron...") cuando el volumen de datos lo justifique.

### Confianza y calidad
- Sello "Comercio verificado" tras validación manual de RFC/domicilio, visible en tarjetas — sube conversión de clic a WhatsApp.
- Política de "promo vencida reportada = penalización de visibilidad" para mantener el catálogo confiable.

---

## 10. Roadmap sugerido (fases)

1. **MVP (6–8 semanas)**: auth, alta de comercio + membresía PayPal, CRUD de promociones con moderación manual, feed con filtros básicos, detalle, favoritos, votos, panel admin mínimo.
2. **V1.1**: mapa dividido, promociones flash con geocerca, notificaciones push/email, dashboard de métricas del comercio.
3. **V1.2**: búsqueda avanzada (Meilisearch), boost pagado, banners, sello de verificación.
4. **V2**: recomendaciones personalizadas, check-in geolocalizado/gamificación, app-shell PWA instalable, expansión multi-ciudad.

---

## 11. Contenido de este entregable de código

Este paquete incluye un **scaffold funcional** de Next.js + Prisma + Tailwind con:
- Modelo de datos completo (`prisma/schema.prisma`).
- Tokens de diseño (paleta, tipografía) en `tailwind.config.ts` y `globals.css`.
- Componentes reutilizables clave (`Navbar`, `CategoryNav`, `PromoCard`, `FiltersBar`, `MapView`, `CountdownRing`, `VoteWidget`).
- Pantallas: Home/Explorar, Detalle de promoción, Dashboard de comercio, Panel de administrador (moderación).
- Rutas API de ejemplo (feed de promociones, votar, webhook de PayPal) con la lógica de negocio central comentada.

No incluye `node_modules` ni build; es la base de código para continuar el desarrollo (`npm install` y conectar variables de entorno reales).
