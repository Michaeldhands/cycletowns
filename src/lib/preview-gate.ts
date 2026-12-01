/* The investor preview gate.

   While DEMO_PASSWORD is set, the site is a private preview: visitors without the preview cookie
   see the public holding page at "/" and can reach only the pages listed in PUBLIC below. Unset
   DEMO_PASSWORD and the gate disappears — the whole site is public again.

   This keeps a demo private; it is not account security. The cookie holds a hash of the password,
   so changing DEMO_PASSWORD signs every viewer out. Runs in the proxy, so Web Crypto only. */

export const PREVIEW_COOKIE = "ct_preview";

/** Reachable without the password. Prefix match. */
const PUBLIC = [
  "/welcome", "/preview", "/privacy", "/terms", "/contact", "/image-credits",
  "/subscribed", "/unsubscribed", "/thanks", "/offline",
  "/api/subscribe", "/api/unsubscribe", "/api/stripe/webhook", "/api/health", "/api/preview",
  "/manifest.webmanifest", "/robots.txt", "/sitemap.xml", "/__forms.html",
];

export const isPublicPath = (path: string) => PUBLIC.some((p) => path === p || path.startsWith(p + "/"));

export async function previewToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`cycletowns-preview:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
