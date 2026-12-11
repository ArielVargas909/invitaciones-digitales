// Genera las claves para los avisos push. Ejecútalo EN TU COMPUTADOR (no las compartas):
//   node scripts/gen-vapid.mjs
// Luego copia VAPID_PUBLIC_KEY como variable normal y VAPID_PRIVATE_KEY como SECRETO en Cloudflare Pages.
import { generateKeyPairSync } from 'node:crypto';

const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pub = publicKey.export({ format: 'jwk' });
const priv = privateKey.export({ format: 'jwk' });
const b64u = (s) => s;
const raw = Buffer.concat([Buffer.from([4]), Buffer.from(pub.x, 'base64url'), Buffer.from(pub.y, 'base64url')]);

console.log('\nVAPID_PUBLIC_KEY  (variable normal):');
console.log(raw.toString('base64url'));
console.log('\nVAPID_PRIVATE_KEY (SECRETO, no lo compartas):');
console.log(b64u(priv.d));
console.log('\nVAPID_SUBJECT (variable normal, opcional):  mailto:tucorreo@ejemplo.com\n');
