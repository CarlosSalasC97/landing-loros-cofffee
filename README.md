# Loro's Coffee

Sitio web de Loro's Coffee, cafetería de Río Claro, Puntarenas (Costa Rica). Hecho con Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 y Supabase (PostgreSQL).

## Qué incluye

| Ruta | Descripción |
| --- | --- |
| `/` | Página principal: presentación, catálogo, redes sociales y contacto |
| `/arma-tu-pedido` | El cliente se identifica (y crea su tarjeta si no tiene), arma su pedido y lo envía por WhatsApp |
| `/tarjeta` | Lleva a la tarjeta guardada en el celular o, si no hay, a `/arma-tu-pedido`, donde se registra |
| `/tarjeta/[codigo]` | Tarjeta del cliente con sus sellos y su historial |
| `/login` | Ingreso del personal |
| `/admin` | Panel: canjear premios y corregir sellos |
| `/admin/insumos`, `/admin/productos`, `/admin/recetas` | Registro de insumos, productos y recetas |
| `/admin/comandas` | Registro de comandas del mostrador; con el teléfono del cliente suman su sello |
| `/admin/comandas/reporte` | Venta del día, créditos pendientes, exportación a Excel y cierre hacia Contabilidad (el cierre, solo `admin`) |
| `/admin/contabilidad` | Ventas, gastos, costo de insumos, resumen mensual y exportación a CSV (solo rol `admin`) |
| `/admin/contabilidad/operaciones` | Capital, traslados, abonos, compra, baja y venta de equipo (solo `admin`) |
| `/admin/contabilidad/reportes` | Estado de resultados, mayor, balances, cierre y diario, con exportación a Excel (solo `admin`) |

## Cómo ejecutarlo

Requiere Node.js 20.9 o superior.

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Crea el archivo `.env.local` en la raíz (ver [Variables de entorno](#variables-de-entorno)).

3. Inicia el servidor de desarrollo y abre <http://localhost:3000>:

   ```bash
   npm run dev
   ```

La página principal y `/arma-tu-pedido` funcionan sin base de datos. El ingreso, el panel y las tarjetas de lealtad sí la necesitan.

Otros comandos:

| Comando | Uso |
| --- | --- |
| `npm run build` | Compilación de producción |
| `npm start` | Sirve la compilación |
| `npm run lint` | Revisa el código con ESLint |

## Variables de entorno

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Cadena de conexión del *Transaction pooler* de Supabase (Connect), con la contraseña |
| `SESSION_SECRET` | Sí | Texto aleatorio largo para firmar las sesiones |
| `NEXT_PUBLIC_SITE_URL` | En producción | Dominio real; lo usan las vistas previas al compartir enlaces |

Para generar `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Base de datos

`db/supabase/esquema.sql` crea todas las tablas y se ejecuta una vez en el SQL Editor de Supabase.

La conexión exige el certificado de Supabase en `certs/supabase-ca.crt`: se descarga en Database → Settings → SSL Configuration.

Para pasar los datos desde un export de TiDB, `node db/supabase/convertir-datos.mjs <carpeta-del-export>` genera `supabase-datos.sql` en esa carpeta. Los demás scripts de `db/` son del esquema anterior en TiDB.

El servidor de desarrollo usa la misma base que indique `.env.local`: lo que se registre al probar queda guardado.

## Estructura

```text
src/
  app/            páginas y rutas
  components/     componentes de interfaz, agrupados por área
  controllers/    Server Actions: validan formularios y permisos
  models/         consultas SQL
  data/           contenido y reglas editables
  lib/            sesión, conexión a la base de datos, fechas y formato
  types/          tipos compartidos
  proxy.ts        exige iniciar sesión para entrar a /admin
db/               scripts SQL
public/images/    logo y fotos
```

## Cambiar el contenido

Casi todo el contenido editable está en `src/data/`:

| Archivo | Contenido |
| --- | --- |
| `site.ts` | Nombre, WhatsApp, dirección, horario, mapa y menú de navegación |
| `orderMenu.ts` | Productos, opciones y precios de "Arma tu pedido" y de las comandas |
| `loyalty.ts` | Sellos necesarios, compra mínima, sellos de bienvenida y premio |
| `social.ts` | Perfiles y publicaciones de Instagram y TikTok |
| `team.ts` | Foto y reel de la familia |
| `accounting.ts` | Categorías de gasto y métodos de pago |
| `ledger.ts` | Cuentas contables, operaciones y reportes |
| `comandas.ts` | Formas de pago y límites de las comandas |
| `adminNav.ts` | Menú del panel |
| `supplies.ts` | Unidades de los insumos |

El catálogo de la página principal es una imagen; `orderMenu.ts` y los productos registrados en el panel son independientes de ella y entre sí: cambiar uno no actualiza los otros.

Un método de pago nuevo también requiere modificar el tipo `PaymentMethod` y la columna `metodo_pago` de la base de datos.

## Cambiar las imágenes

Reemplaza el archivo en `public/images/` conservando el mismo nombre:

| Archivo | Uso |
| --- | --- |
| `logo.png` | Logo e ícono del sitio |
| `hero-bg.webp` | Fondo del inicio |
| `og-image.jpg` | Vista previa al compartir el enlace (1200 × 630) |
| `menu/menu.jpg` | Menú que muestra el catálogo |
| `team/familia.jpg` | Foto de la familia; solo se muestra si `team.ts` no tiene un reel (`instagramReelId`) |

## Tipografía y colores

- Títulos en Alfa Slab One y texto en Montserrat, cargadas en `src/app/layout.tsx`.
- Los colores de la marca están en el bloque `@theme` de `src/app/globals.css`.
