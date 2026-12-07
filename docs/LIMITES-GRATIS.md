# Límites del Plan Gratuito y Plan de Salida a Supabase Pro

Eventos & Papel puede lanzarse y validarse en producción con **costo cero** combinando:
- **GitHub** (código, CI, keepalive y respaldos semanales cifrados)
- **Cloudflare Pages Free** (hosting estático, CDN global, HTTPS y Pages Functions para vista previa OG)
- **Supabase Free** (PostgreSQL, Auth, RLS, RPCs y Storage)
- **Resend Free** (envío de enlaces mágicos vía SMTP con dominio propio)

---

## Límites clave del plan gratuito

| Servicio | Recurso | Límite Free | Semáforo ámbar (70%) | Semáforo rojo (90%) |
|---|---|---|---|---|
| **Supabase Free** | Base de datos PostgreSQL | **500 MB** | ~350 MB | ~450 MB |
| **Supabase Free** | Archivos en Storage | **1 GB** | ~700 MB | ~900 MB |
| **Supabase Free** | Tráfico egresado (egress) | **5 GB / mes** | ~3,5 GB / mes | ~4,5 GB / mes |
| **Supabase Free** | Inactividad | Pausa tras 7 días sin actividad | Mitigado por `.github/workflows/keepalive.yml` cada 2 días | — |
| **Supabase Free** | Respaldos automáticos | No incluidos en Free | Mitigado por `.github/workflows/backup.yml` semanal cifrado | — |
| **Resend Free** | Correos transaccionales | **100 / día** y **3.000 / mes** | ~70–80 / día | ~90 / día |
| **Cloudflare Pages Free** | Ancho de banda / requests estáticos | Ilimitado (100.000 invokes/día en Functions) | ~70.000 invokes/día | ~90.000 invokes/día |

---

## Medidas de ahorro ya activas en el código
1. **Compresión agresiva de fotos en el navegador**: toda foto de galería se convierte a **WebP**, máximo **1600 px** y **≤ 200 KB** antes de subirla.
2. **Tope de fotos por paquete**: máximo **6 fotos** en Interactiva y **8 fotos** en Premium.
3. **Tope en comprobantes y buckets**: comprobantes y buckets limitados a **≤ 1 MB** y solo imágenes `JPEG/PNG/WebP`.
4. **Caché larga e inmutable** en `/assets/*` (`public/_headers`) y caché en edge (`s-maxage=300`) para vistas previas `/i/:slug`.
5. **Tarjeta "Uso"** en `/panel/admin` para vigilar BD y Storage en tiempo real.

---

## Cuándo pasar obligatoriamente a Supabase Pro (USD 25/mes)

Planifica la migración a **Supabase Pro** apenas se cumpla **cualquiera** de estas señales:

1. **Antes de la primera venta con fecha real confirmada y crítica**: en Pro se elimina cualquier riesgo de pausa por inactividad, se activan respaldos diarios automáticos (y opción PITR) y soporte prioritario.
2. **Storage > ~700 MB** (70% de 1 GB) o **tráfico (egress) > ~3,5 GB/mes** (70% de 5 GB).
3. **Base de datos > ~350 MB** (70% de 500 MB).
4. **Correos > ~80/día** (acercándose al tope de 100/día de Resend Free; en ese caso también subir el plan de Resend o repartir notificaciones).

> **Cómo hacer el upgrade:** desde **Supabase Dashboard → Organization → Billing**, cambia el proyecto a **Pro** sin migración de datos ni downtime. La URL, claves y migraciones permanecen exactamente iguales.
