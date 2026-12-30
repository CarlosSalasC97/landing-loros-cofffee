# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Qué es

Sitio de Loro's Coffee (Costa Rica): landing pública, "Arma tu pedido", tarjeta de lealtad digital y panel administrativo (sellos, comandas, insumos, productos, recetas y contabilidad). Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 y Supabase (PostgreSQL, con `pg` y SQL escrito a mano).

## Comandos

```bash
npm run dev        # http://localhost:3000
npm run build
npm run lint
npx tsc --noEmit   # verificación de tipos sin compilar
```

No hay framework de pruebas configurado. Ten presente que `npm run dev` usa la base real: lo que se registre al probar queda guardado.

## Entorno y base de datos

- `.env.local` necesita `DATABASE_URL` (Transaction pooler de Supabase) y `SESSION_SECRET`. `NEXT_PUBLIC_SITE_URL` es opcional (dominio real, para Open Graph). La conexión usa el certificado `certs/supabase-ca.crt`.
- Sin base de datos funcionan la landing y `/arma-tu-pedido`; el login, el panel y las tarjetas sí la necesitan.
- No hay ORM ni migraciones automáticas: `db/supabase/esquema.sql` es el esquema completo y los cambios se ejecutan a mano. Las tablas tienen RLS sin políticas para cerrar la API pública de Supabase; una tabla nueva también debe activarlo. Los otros `.sql` de `db/` son del esquema anterior en TiDB.

## Arquitectura

El código con base de datos sigue un MVC sobre el App Router:

- **`src/app/`**: páginas (Server Components). Leen datos llamando directamente a los modelos.
- **`src/controllers/`**: Server Actions (`"use server"`). Validan el `FormData`, revisan la sesión, llaman al modelo y devuelven un estado `{ error?, success?, values? }` o redirigen.
- **`src/models/`**: único lugar con SQL. Usan `query` y `withTransaction` de `src/lib/db.ts` y convierten las filas (columnas en español) a tipos con nombres en inglés.
- **`src/data/`**: contenido y reglas editables: textos, menú, límites de formularios, categorías, navegación, programa de lealtad.
- **`src/lib/`**: funciones puras y utilidades de servidor (sesión, cookies, fechas, formato).

Los formularios son Client Components con `useActionState`; `values` devuelve lo escrito para no perderlo cuando hay error. Los `<select>` necesitan una `key` con su valor, porque React no reaplica `defaultValue` tras el envío.

### Sesión y permisos

- La sesión es un JWT en cookie (`src/lib/session.ts`). `src/proxy.ts` (el reemplazo de `middleware` en Next 16) protege `/admin/*` y `/login`, pero solo comprueba que haya sesión.
- Cada Server Action y route handler del panel debe verificar el acceso por su cuenta: `requireStaff()` o `getSession()` para cualquier usuario del personal, `requireAdmin()` para lo exclusivo del rol `admin`, como contabilidad y el cierre de comandas (`src/lib/adminAccess.ts`).
- Para agregar una página al panel: crear la ruta en `src/app/admin`, usar `AdminPageShell` y sumarla a `src/data/adminNav.ts`. `adminOnly` solo afecta al menú; la página necesita además `requireAdmin()`.

### Seguridad

- Leer los campos siempre con `readField` (`src/lib/formData.ts`), que quita caracteres de control, y pasar los valores al SQL solo como parámetros.
- El login y las tarjetas limitan los intentos por IP y por usuario o teléfono (`src/lib/rateLimit.ts`, límites en `src/data/security.ts`, tabla `intentos_acceso`). Si el contador falla, deja pasar.
- El teléfono solo no abre una tarjeta: el nombre debe coincidir (`namesMatch`).
- Las cabeceras y la CSP están en `next.config.ts`; un iframe, imagen o servicio externo nuevo debe agregarse ahí.

### Dos catálogos y una tabla de productos

Son independientes; cambiar uno no actualiza los otros:

- `public/images/menu/menu.jpg`: imagen del menú que muestra el catálogo de la landing.
- `src/data/orderMenu.ts`: productos, opciones y precios de "Arma tu pedido".
- Tabla `productos`: la que usan el panel y las recetas.

### Arma tu pedido

Primero pide nombre y teléfono y revisa si hay tarjeta (`rememberExistingCard`, que la guarda en la cookie si el nombre coincide y solo devuelve sí o no); sin tarjeta, el cliente la registra ahí mismo antes de ver el menú. Es el único lugar donde se registran tarjetas: `/tarjeta` abre la tarjeta recordada en la cookie o, si no hay, la busca por nombre y teléfono (`lookUpCard`; basta una palabra del nombre en común). Si la base falla, sigue al menú: una falla nunca frena un pedido. Lo demás funciona en el cliente: el carrito vive en `sessionStorage` (`src/lib/orderStore.ts`, con `useSyncExternalStore`), los precios se calculan en `src/lib/order.ts` y el pedido se envía como mensaje de WhatsApp. No se guarda en la base de datos.

Las comandas del panel reutilizan `MenuPicker` y `OrderItemList`, pero guardan el carrito en estado local para no mezclarlo con el pedido público.

### Exportaciones

- Movimientos del mes: CSV (`buildEntriesCsv`).
- Reportes contables y ventas del día: `.xlsx` con `write-excel-file`; las hojas se arman en `src/lib/*Workbook.ts` y se responden con `xlsxResponse`.

### Reglas de negocio

- **Comandas**: se guardan con los precios de `orderMenu.ts`, recalculados en el servidor; se anulan, no se borran. El cierre del día crea en Contabilidad las ventas cobradas (un crédito cuenta el día en que se paga), y un día cerrado ya no admite cambios. El consecutivo es `MAX(numero) + 1` con llave única, porque las secuencias dejan saltos.
- **Consumo de insumos**: guardar una comanda descuenta de `insumos.existencia` la receta de cada producto y la anota en `consumos_insumos` con el costo del momento; anularla devuelve lo anotado. La existencia puede quedar negativa: nunca frena una venta. `src/data/menuRecipes.ts` liga el menú con los nombres de la tabla `productos`; los extras y las opciones de crepas y waffles (`Crepa: …`, `Waffle: …`, `Topping: …`) tienen su propia receta, que se suma a la del producto.
- **Lealtad**: `clientes.sellos` guarda el saldo y `movimientos_sellos` el historial; todo cambio actualiza ambos en la misma transacción. El sello se suma al guardar una comanda con teléfono y total desde `minimumPurchase` (`src/data/loyalty.ts`), uno por comanda (`movimientos_sellos.comanda_id`, única), y se quita al anularla, salvo que el saldo ya sea 0 porque se canjeó. El botón manual del panel es para correcciones. El límite de sellos se comprueba en el `WHERE` del `UPDATE`, para que dos clics simultáneos no lo superen.
- **Contabilidad**: los movimientos nunca se editan ni se borran, se anulan (`anulado_en`, `anulado_por`), y los totales excluyen los anulados. Solo puede haber un registro vigente de ventas por día.
- **Cierre de meses**: un mes anterior al actual se puede cerrar y reabrir desde Contabilidad (`meses_cerrados`). Cerrado no admite registros ni anulaciones: al registrar se valida con `findDateError` (`src/lib/accountingDates.ts`) y al anular con `inOpenMonth` en el `UPDATE`.
- **Inventario**: comprar insumos (gasto de categoría `insumos`) no resta ganancia; suma al inventario en colones y, si se detallan, a `insumos.existencia`. La ganancia del mes es ventas − gastos operativos − costo de insumos, que se registra una vez por mes en `costos_insumos`.
- **Equipo**: comprarlo no resta ganancia y no se deprecia. Dar de baja resta su costo como pérdida y venderlo se registra aparte como ingreso; ambas cuentan también en el resumen del mes.
- **Capital, traslados y abonos**: la publicidad y el equipo a crédito que se eligen en esa pantalla se guardan como movimientos (`expenseOperations`), no en `operaciones_balance`, para que cuenten en el mes y admitan abonos.
- **Reportes contables**: diario, mayor, balances y cierre no se guardan; `src/lib/ledger.ts` los calcula por partida doble desde `movimientos_contables`, `costos_insumos` y `operaciones_balance` (capital, equipo, traslados y abonos). Las cuentas y operaciones están en `src/data/ledger.ts`. Efectivo va a Efectivo; SINPE y tarjeta, a Banco; `credito`, a Cuentas por pagar. La ganancia de meses anteriores queda en Utilidades acumuladas.
- **Pasivos**: los registrados a mano (`pasivos`, abonos en `abonos_pasivos`) son préstamos, impuestos y otras cuentas. Según su origen, el asiento va contra Efectivo o Banco, contra un gasto (resta ganancia ese mes) o contra Utilidades acumuladas (deuda anterior a la app). Se anulan, no se borran, y con abonos vigentes no se pueden anular. Las compras a crédito siguen en `movimientos_contables`.
- **Categorías de gasto**: las fijas están en `src/data/accounting.ts` y las creadas desde «Registrar gasto» en la tabla `categorias_gasto`; para listarlas se usa `listExpenseCategories`, que une ambas.
- **Fechas**: "hoy" se calcula en hora de Costa Rica con `src/lib/dates.ts`. Las fechas viajan como texto `YYYY-MM-DD`; usar esas funciones en lugar de `new Date()` directo.

## Convenciones

- Identificadores en inglés; textos de la interfaz, rutas, parámetros de URL, tablas y columnas en español.
- Los colores, fuentes y radios de la marca son tokens de Tailwind definidos en el `@theme` de `src/app/globals.css` (`bg-cream`, `text-brown`, `font-heading`…).
