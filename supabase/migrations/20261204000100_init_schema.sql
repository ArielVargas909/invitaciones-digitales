-- ============================================================================
-- Migración 0001: Esquema base para Eventos & Papel
-- Tablas: organizers, invitations, guests, rsvps, orders (+ rsvp_rate_limits)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Función reutilizable para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. organizers: perfil del organizador vinculado 1:1 con auth.users
-- ----------------------------------------------------------------------------
CREATE TABLE public.organizers (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text,
  whatsapp text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_organizers_updated_at
  BEFORE UPDATE ON public.organizers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Crea automáticamente el registro en organizers cuando se registra un usuario en auth.users
CREATE OR REPLACE FUNCTION public.handle_new_organizer()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.organizers (id, full_name, email)
  VALUES (
    NEW.id,
    coalesce(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_organizer();

-- ----------------------------------------------------------------------------
-- 2. invitations: invitaciones creadas por cada organizador
-- ----------------------------------------------------------------------------
CREATE TABLE public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id uuid NOT NULL REFERENCES public.organizers(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 3 AND 100),
  theme_slug text NOT NULL
    CHECK (char_length(trim(theme_slug)) BETWEEN 1 AND 80),
  content jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(content) = 'object'),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX invitations_organizer_id_idx
  ON public.invitations (organizer_id);

CREATE INDEX invitations_published_slug_idx
  ON public.invitations (slug)
  WHERE status = 'published';

CREATE TRIGGER trg_invitations_updated_at
  BEFORE UPDATE ON public.invitations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. guests: lista privada de invitados con token único y cupo (party_size)
-- ----------------------------------------------------------------------------
CREATE TABLE public.guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  name text NOT NULL
    CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  token text NOT NULL DEFAULT encode(extensions.gen_random_bytes(16), 'hex')
    CHECK (char_length(token) >= 16),
  party_size integer NOT NULL DEFAULT 1
    CHECK (party_size BETWEEN 1 AND 20),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT guests_token_unique UNIQUE (token),
  CONSTRAINT guests_invitation_token_unique UNIQUE (invitation_id, token)
);

CREATE INDEX guests_invitation_id_idx
  ON public.guests (invitation_id);

CREATE TRIGGER trg_guests_updated_at
  BEFORE UPDATE ON public.guests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. rsvps: confirmaciones de asistencia recibidas vía RPC
-- ----------------------------------------------------------------------------
CREATE TABLE public.rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_id uuid REFERENCES public.guests(id) ON DELETE SET NULL,
  guest_name text NOT NULL
    CHECK (char_length(trim(guest_name)) BETWEEN 1 AND 120),
  attending boolean NOT NULL,
  party_size integer NOT NULL
    CHECK (party_size BETWEEN 0 AND 20),
  message text
    CHECK (message IS NULL OR char_length(message) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rsvps_attending_party_size_chk CHECK (
    (attending = false AND party_size = 0)
    OR (attending = true AND party_size >= 1)
  )
);

CREATE INDEX rsvps_invitation_id_created_at_idx
  ON public.rsvps (invitation_id, created_at DESC);

CREATE INDEX rsvps_guest_id_idx
  ON public.rsvps (guest_id);

-- ----------------------------------------------------------------------------
-- 5. orders: pedidos y registro de pagos (QR / transferencia)
-- ----------------------------------------------------------------------------
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id uuid NOT NULL REFERENCES public.organizers(id) ON DELETE CASCADE,
  invitation_id uuid REFERENCES public.invitations(id) ON DELETE SET NULL,
  package_id text NOT NULL
    CHECK (package_id IN ('esencial', 'completo', 'personalizado')),
  amount_bs numeric(10, 2)
    CHECK (amount_bs IS NULL OR amount_bs >= 0),
  currency text NOT NULL DEFAULT 'BOB'
    CHECK (currency = 'BOB'),
  payment_method text NOT NULL DEFAULT 'qr'
    CHECK (payment_method IN ('qr', 'transferencia', 'efectivo')),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'cancelled', 'refunded')),
  payment_reference text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX orders_organizer_id_idx
  ON public.orders (organizer_id);

CREATE INDEX orders_invitation_id_idx
  ON public.orders (invitation_id);

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. rsvp_rate_limits: tabla interna para limitar frecuencia de confirmaciones
-- ----------------------------------------------------------------------------
CREATE TABLE public.rsvp_rate_limits (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  rate_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX rsvp_rate_limits_lookup_idx
  ON public.rsvp_rate_limits (invitation_id, rate_key, created_at DESC);
