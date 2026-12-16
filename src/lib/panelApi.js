import { supabase } from './supabase';
import { RECEIPTS_BUCKET } from './payments/ManualQrProvider';

function client() {
  if (!supabase) {
    throw new Error('Supabase no está configurado. Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export async function getMyProfile(userId) {
  const { data, error } = await client()
    .from('organizers')
    .select('*') // incluye plan_id si la migración 20261218000100 ya se ejecutó
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function listMyInvitations() {
  const { data, error } = await client()
    .from('invitations')
    .select('*') // incluye client_can_customize si la migración ya se ejecutó
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getMyInvitation(id) {
  const { data, error } = await client()
    .from('invitations')
    .select('*') // incluye client_can_customize si la migración ya se ejecutó
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createInvitation({ organizerId, slug, themeSlug, content, status = 'draft', expiresAt = null }) {
  const { data, error } = await client()
    .from('invitations')
    .insert({
      organizer_id: organizerId,
      slug,
      theme_slug: themeSlug,
      content,
      status,
      expires_at: expiresAt,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateInvitation(id, patch) {
  const { data, error } = await client()
    .from('invitations')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Solo administrador: permite (o no) que el cliente personalice el tipo de letra de su invitación. */
export async function setClientCanCustomize(id, allowed) {
  return updateInvitation(id, { client_can_customize: allowed });
}

export async function setInvitationStatus(id, status) {
  return updateInvitation(id, { status });
}

export async function deleteInvitation(id) {
  const { error } = await client().from('invitations').delete().eq('id', id);
  if (error) throw error;
}

export async function listGuests(invitationId) {
  const { data, error } = await client()
    .from('guests')
    .select('id, invitation_id, name, token, party_size, notes, created_at')
    .eq('invitation_id', invitationId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function addGuest(invitationId, { name, party_size = 1, notes = null }) {
  const { data, error } = await client()
    .from('guests')
    .insert({ invitation_id: invitationId, name, party_size, notes })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function importGuestsBulk(invitationId, guests) {
  const rows = guests.map((g) => ({
    invitation_id: invitationId,
    name: g.name,
    party_size: g.party_size,
    notes: g.notes ?? null,
  }));
  const { data, error } = await client().from('guests').insert(rows).select();
  if (error) throw error;
  return data ?? [];
}

export async function deleteGuest(guestId) {
  const { error } = await client().from('guests').delete().eq('id', guestId);
  if (error) throw error;
}

export async function listRsvps(invitationId) {
  const { data, error } = await client()
    .from('rsvps')
    .select('id, invitation_id, guest_id, guest_name, attending, party_size, dietary_restrictions, message, created_at, updated_at')
    .eq('invitation_id', invitationId)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function listOrdersForInvitation(invitationId) {
  const { data, error } = await client()
    .from('orders')
    .select('*')
    .eq('invitation_id', invitationId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getSignedReceiptUrl(receiptPath, expiresInSeconds = 300) {
  const { data, error } = await client()
    .storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrl(receiptPath, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}

export async function adminListOrders(status = null) {
  const { data, error } = await client().rpc('admin_list_orders', {
    p_status: status,
  });
  if (error) throw error;
  return data ?? [];
}

export async function adminApproveOrder({ orderId, expiresDays, maxGuests, reviewNotes = '' }) {
  const { data, error } = await client().rpc('approve_order', {
    p_order_id: orderId,
    p_expires_days: Number(expiresDays),
    p_max_guests: Number(maxGuests),
    p_review_notes: reviewNotes.trim() || null,
  });
  if (error) throw error;
  return data;
}

export async function adminMarkOrderPaid({
  orderId,
  paymentMethod = 'qr',
  reviewNotes = '',
  expiresDays = null,
  maxGuests = null,
}) {
  const { data, error } = await client().rpc('admin_mark_order_paid', {
    p_order_id: orderId,
    p_payment_method: paymentMethod,
    p_review_notes: reviewNotes.trim() || null,
    p_expires_days: expiresDays !== null && expiresDays !== '' ? Number(expiresDays) : null,
    p_max_guests: maxGuests !== null && maxGuests !== '' ? Number(maxGuests) : null,
  });
  if (error) throw error;
  return data;
}

export async function adminRejectOrder({ orderId, reviewNotes }) {
  const { data, error } = await client().rpc('reject_order', {
    p_order_id: orderId,
    p_review_notes: reviewNotes,
  });
  if (error) throw error;
  return data;
}

export async function getAnalyticsSummary(days = 30) {
  const { data, error } = await client().rpc('get_analytics_summary', {
    p_days: Number(days),
  });
  if (error) throw error;
  return data;
}

export async function adminGetUsage() {
  const { data, error } = await client().rpc('admin_usage');
  if (error) throw error;
  return data;
}

/** Avisa al administrador (push) que el cliente pidió pagar. No falla si no hay avisos configurados. */
export async function notifyPaymentRequest() {
  try {
    const { data } = await client().auth.getSession();
    const token = data?.session?.access_token;
    if (!token) return;
    await fetch('/api/payment-request', { method: 'POST', headers: { authorization: `Bearer ${token}` } });
  } catch {
    /* el aviso es opcional */
  }
}

/** El administrador habilita más ediciones gratis en una invitación publicada (edición extra pagada). */
export async function addFreeEdits(invitationId, currentFreeEdits, amount = 1) {
  return updateInvitation(invitationId, { free_edits: Math.min(100, (currentFreeEdits ?? 4) + amount) });
}
