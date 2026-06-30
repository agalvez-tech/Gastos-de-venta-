# Gastos de Venta — RK Palanca Fontestad

App independiente (React + Vite) para que los agentes rellenen los gastos de una venta y descarguen un PDF corporativo para el vendedor. No es una calculadora fiscal: cada importe se introduce manualmente, salvo el IVA de los honorarios de agencia (21% sobre la base) y el total/neto, que son simples sumas de lo introducido.

## Campos del formulario
- Dirección/referencia del inmueble (opcional)
- Precio de venta
- Plusvalía municipal (IIVTNU)
- Ganancia o pérdida patrimonial (selector + importe — informativo, no se suma al total de gastos)
- Gastos cancelación hipoteca (con casilla "sin hipoteca")
- Gastos cancelación registral (notaría, registro y gestoría)
- Gastos de notaría del vendedor
- Honorarios agencia inmobiliaria (se introduce la base; el documento añade el IVA 21% y muestra el total)
- CEE (Certificado de Eficiencia Energética)

El PDF generado muestra el total de gastos y el neto estimado para el vendedor (precio de venta − total gastos), dejando claro que la ganancia/pérdida patrimonial se liquida aparte en el IRPF.

## Desarrollo local
```bash
npm install
npm run dev
```

## Deploy en Vercel

### Opción A — Vercel CLI
```bash
npm install
npx vercel --prod
```

### Opción B — GitHub + Vercel Dashboard
1. Sube este repositorio a GitHub
2. Ve a vercel.com/new e importa el repositorio
3. Framework: **Vite** (autodetectado)
4. Build command: `npm run build`
5. Output directory: `dist`
