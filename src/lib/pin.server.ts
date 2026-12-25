// Only a fingerprint of the entrance number is kept here, never the number itself.
const PIN_FINGERPRINT = "43ce4aa6547bf91c4ec1193695a271f0fd063ffc57ece5ec57767af02eeb6c12";

export async function verifyPin(pin: string): Promise<boolean> {
  const bytes = new TextEncoder().encode(`our-christmas:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return hex === PIN_FINGERPRINT;
}
