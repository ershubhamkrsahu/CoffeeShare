const algorithm = "AES-GCM";

export async function createTransferKey() {
  return crypto.subtle.generateKey({ name: algorithm, length: 256 }, true, ["encrypt", "decrypt"]);
}

export async function exportTransferKey(key) {
  const raw = new Uint8Array(await crypto.subtle.exportKey("raw", key));
  return btoa(String.fromCharCode(...raw)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export async function importTransferKey(value) {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const raw = Uint8Array.from(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")), (char) => char.charCodeAt(0));
  return crypto.subtle.importKey("raw", raw, algorithm, false, ["decrypt"]);
}

export async function encryptChunk(buffer, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: algorithm, iv }, key, buffer));
  const payload = new Uint8Array(iv.length + encrypted.length);
  payload.set(iv);
  payload.set(encrypted, iv.length);
  return payload;
}

export async function decryptChunk(payload, key) {
  const bytes = new Uint8Array(payload);
  return crypto.subtle.decrypt({ name: algorithm, iv: bytes.slice(0, 12) }, key, bytes.slice(12));
}
