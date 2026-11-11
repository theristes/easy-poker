export const randomId = (size = 16) => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(size)),
  (value) => value.toString(16).padStart(2, "0")).join("");