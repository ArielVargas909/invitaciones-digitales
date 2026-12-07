# Respaldo y Restauración de Base de Datos — Eventos & Papel

El workflow [`.github/workflows/backup.yml`](../.github/workflows/backup.yml) genera automáticamente un respaldo semanal (y bajo demanda con **Run workflow**) de los datos de PostgreSQL, comprimido con `gzip` y cifrado con **OpenSSL AES-256-CBC + PBKDF2**, y lo conserva como artefacto de GitHub Actions durante **30 días**.

> **IMPORTANTE sobre fotos y archivos de Storage:**
> Este respaldo cubre únicamente las **tablas de datos** (`--data-only`: organizadores, invitaciones, invitados, confirmaciones RSVP, pedidos y métricas). **Las fotos y comprobantes almacenados en Supabase Storage (`invitation-media` y `payment-receipts`) NO se respaldan en este artefacto.**
> Los clientes y el equipo de Eventos & Papel deben conservar siempre sus archivos originales fuera de Storage.

---

## 1. Secretos necesarios en GitHub Actions

Configúralos en **GitHub → Settings → Secrets and variables → Actions**:
- `SUPABASE_DB_URL`: cadena de conexión **Session pooler** (compatible con IPv4) tomada de **Supabase Dashboard → Connect → Session pooler**.
- `BACKUP_PASSPHRASE`: frase secreta larga y aleatoria (guárdala en un gestor de contraseñas; sin ella el archivo `.enc` no puede descifrarse).

---

## 2. Cómo descifrar un respaldo

1. Descarga el artefacto `supabase-backup-<run_id>.zip` desde **GitHub → Actions → Supabase Weekly Encrypted Backup** y descomprímelo para obtener `eventosypapel-YYYYMMDD-HHMMSS.sql.gz.enc`.
2. Descifra el archivo localmente (te pedirá la contraseña `BACKUP_PASSPHRASE` de forma interactiva para no dejarla en el historial):

```bash
openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 \
  -in eventosypapel-YYYYMMDD-HHMMSS.sql.gz.enc \
  -out eventosypapel-restore.sql.gz
```

3. Descomprime el SQL:

```bash
gunzip eventosypapel-restore.sql.gz
```

---

## 3. Cómo restaurar los datos en un proyecto Supabase

> Prueba primero en una base temporal o local antes de restaurar sobre producción.

1. Aplica el esquema base limpio con las migraciones del repositorio:
   ```bash
   npx supabase link --project-ref <TU_PROJECT_REF>
   npx supabase db push
   ```
2. Importa los datos descifrados usando `psql` con la cadena **Session pooler** del proyecto destino:
   ```bash
   psql "$SUPABASE_DB_URL" --single-transaction -v ON_ERROR_STOP=1 -f eventosypapel-restore.sql
   ```
3. Verifica conteos básicos (`invitations`, `guests`, `rsvps`, `orders`) y que tu cuenta administradora tenga `is_admin = true`.
4. Elimina de tu equipo los archivos sin cifrar (`eventosypapel-restore.sql`) cuando termines.
