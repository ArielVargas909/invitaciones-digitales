import { supabase } from './supabase';

function client() {
  if (!supabase) {
    throw new Error('Supabase no está configurado. Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export async function listMyInvitations() {
  const { data, error } = await client()
    .from('invitations')
    .select('id, slug, theme_slug, content, status, expires_at, created_at, updated_at')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getMyInvitation(id) {
  const { data, error } = await client()
    .from('invitations')
    .select('id, organizer_id, slug, theme_slug, content, status, expires_at, created_at, updated_at')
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
