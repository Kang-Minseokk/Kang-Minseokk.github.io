// 비밀 키를 암호로 잠가 두는 금고(PBKDF2 → AES-GCM). 브라우저 저장소에는 잠긴 덩어리만 남고, 풀린 키는 화면의 메모리에만 있다.
export const MIN_PASS = 12;
const ITER = 600000;
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (t: string) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

async function deriveKey(pass: string, salt: Uint8Array<ArrayBuffer>) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function seal(text: string, pass: string): Promise<string> {
  if (pass.length < MIN_PASS) throw new Error('암호가 너무 짧습니다.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await deriveKey(pass, salt), new TextEncoder().encode(text)));
  return [salt, iv, ct].map(b64).join('.');
}

// 암호가 틀리거나 내용이 손상됐으면 null
export async function open(blob: string, pass: string): Promise<string | null> {
  try {
    const [salt, iv, ct] = blob.split('.').map(unb64);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await deriveKey(pass, salt), ct));
  } catch { return null; }
}
