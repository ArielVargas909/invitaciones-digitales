-- ============================================================================
-- El administrador puede crear el pedido de pago de la invitación de un cliente
-- ----------------------------------------------------------------------------
-- Antes: solo el dueño de la invitación podía crear su pedido, así que al pulsar
-- "Pagar" desde la cuenta del administrador salía:
--   new row violates row-level security policy for table "orders"
-- Ahora: el administrador también puede crearlo, siempre a nombre del dueño de la
-- invitación y solo como pedido pendiente (nunca como pagado: para eso está
-- "Pagos" → aprobar, que ya exige ser administrador).
-- No borra datos. Se puede ejecutar más de una vez.
-- ============================================================================

DROP POLICY IF EXISTS "orders_insert_admin_pending" ON public.orders;
CREATE POLICY "orders_insert_admin_pending"
  ON public.orders FOR INSERT TO authenticated
  WITH CHECK (
    public.is_current_user_admin()
    AND status = 'pending'
    AND paid_at IS NULL
    AND invitation_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.invitations i
      WHERE i.id = orders.invitation_id
        AND i.organizer_id = orders.organizer_id
    )
  );
