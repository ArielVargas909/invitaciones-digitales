-- Solicitudes de invitación (formulario público) y suscripciones de aviso (push) del administrador.
-- Solo se accede desde las funciones de Cloudflare con la clave de servicio; ningún rol público ve estas tablas.

CREATE TABLE IF NOT EXISTS public.invitation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  whatsapp text NOT NULL CHECK (whatsapp ~ '^[0-9]{8,15}$'),
  event_type text NOT NULL DEFAULT '' CHECK (char_length(event_type) <= 80),
  package_id text NOT NULL DEFAULT '' CHECK (char_length(package_id) <= 40),
  extra_animations boolean NOT NULL DEFAULT false,
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 600),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'done', 'discarded'))
);
CREATE INDEX IF NOT EXISTS invitation_requests_created_idx ON public.invitation_requests (created_at DESC);
CREATE INDEX IF NOT EXISTS invitation_requests_status_idx ON public.invitation_requests (status);

CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  label text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx ON public.push_subscriptions (user_id);

ALTER TABLE public.invitation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.invitation_requests, public.push_subscriptions FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.invitation_requests, public.push_subscriptions TO service_role;

NOTIFY pgrst, 'reload schema';
