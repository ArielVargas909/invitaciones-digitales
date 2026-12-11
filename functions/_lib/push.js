/**
 * Aviso push (Web Push) SIN contenido cifrado: solo se firma con VAPID y el service worker
 * muestra un texto fijo. Así no hace falta cifrar cargas y el código es corto y seguro.
 *
 * Variables: VAPID_PUBLIC_KEY (base64url, 65 bytes sin comprimir), VAPID_PRIVATE_KEY (secreto,
 * base64url de 32 bytes), VAPID_SUBJECT (opcional, mailto: o https:). Se generan con
 * `node scripts/gen-vapid.mjs` en tu computador.
 */

const enc = new TextEncoder();

export const b64uToBytes = (s) => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
export const bytesToB64u = (bytes) => {
  let bin = '';
  for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

async function importPrivateKey(publicB64u, privateB64u) {
  const pub = b64uToBytes(publicB64u);
  if (pub.length !== 65 || pub[0] !== 4) throw new Error('vapid_publica_invalida');
  const jwk = {
    kty: 'EC',
    crv: 'P-256',
    x: bytesToB64u(pub.slice(1, 33)),
    y: bytesToB64u(pub.slice(33, 65)),
    d: privateB64u,
    ext: true,
  };
  return crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
}

export async function vapidHeader(endpoint, env) {
  const key = await importPrivateKey(env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);
  const aud = new URL(endpoint).origin;
  const header = bytesToB64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = bytesToB64u(
    enc.encode(
      JSON.stringify({
        aud,
        exp: Math.floor(Date.now() / 1000) + 12 * 3600,
        sub: env.VAPID_SUBJECT || 'mailto:contacto@eventosypapel.com',
      })
    )
  );
  const data = `${header}.${claims}`;
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(data));
  return `vapid t=${data}.${bytesToB64u(sig)}, k=${env.VAPID_PUBLIC_KEY}`;
}

/** Envía un aviso vacío a un endpoint. Devuelve { ok, gone } (gone = suscripción vencida). */
export async function sendPush(endpoint, env) {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        authorization: await vapidHeader(endpoint, env),
        ttl: '86400',
        urgency: 'high',
        'content-length': '0',
      },
    });
    return { ok: res.ok, gone: res.status === 404 || res.status === 410 };
  } catch {
    return { ok: false, gone: false };
  }
}

export const pushConfigured = (env) => Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);
