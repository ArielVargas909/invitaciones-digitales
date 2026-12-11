-- El rol service_role (usado por las funciones de administrador en Cloudflare) necesita
-- permisos explícitos de lectura sobre las tablas que consulta el panel de Clientes.
-- Es idempotente: se puede ejecutar varias veces sin problema.
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT ON public.organizers, public.invitations, public.orders TO service_role;

NOTIFY pgrst, 'reload schema';
