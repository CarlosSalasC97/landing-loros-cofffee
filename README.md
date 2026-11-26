# Loro's Coffee · Landing page

Landing page de Loro's Coffee hecha con Next.js 16 (App Router), React 19, TypeScript y CSS Modules.

## Cómo ejecutarla

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>.

Otros comandos: `npm run build` (compilación de producción), `npm start` (sirve la compilación) y `npm run lint`.

## Estructura

```text
src/
  app/            layout, página principal y estilos globales (colores del logo)
  components/
    ui/           componentes genéricos: Container, Section, SectionHeading, ButtonLink, Chip
    cards/        TeamMemberCard, ProductCard, SocialCard
    sections/     HeroSection, CatalogSection (+ ProductCatalog con filtros), SocialSection, ContactSection
    layout/       Header, Footer
    icons/        íconos SVG (Instagram, TikTok, WhatsApp, mapa, reloj)
  data/           contenido editable: negocio, equipo, productos, redes
  lib/            funciones puras: formato de precio, enlace de WhatsApp, filtro de productos
  types/          tipos compartidos
public/images/    logo e imágenes de ejemplo
```

## Cambiar el contenido

Todo el texto y los datos están en `src/data/`. Los componentes no necesitan cambios.

- `site.ts`: nombre, WhatsApp, dirección, horario y enlace del mapa.
- `team.ts`: nombres y roles del equipo.
- `products.ts`: productos y categorías. Agrega `price` (en colones) para mostrar el precio.
- `social.ts`: usuario y enlace de Instagram y TikTok.

## Reemplazar las imágenes de ejemplo

Sustituye cada archivo de `public/images/` por la foto real **con el mismo nombre**:

| Archivo | Tamaño sugerido |
| --- | --- |
| `hero-bg.jpg` | 1920 × 1080 |
| `team/member-1.jpg` … `member-4.jpg` | 600 × 600 |
| `products/*.jpg` | 800 × 600 |
| `social/instagram-1.jpg` … `-6.jpg` | 600 × 600 |
| `social/tiktok-1.jpg` … `-3.jpg` | 540 × 960 |
| `contact/map.jpg` | 1200 × 600 |

## Tipografía y colores

- Títulos: Alfa Slab One. Texto: Montserrat. Las dos se cargan con `next/font/google`. Si tienes el archivo de la fuente original del logo, cámbiala en `src/app/layout.tsx` usando `next/font/local`.
- Los colores están definidos como variables en `src/app/globals.css`.
