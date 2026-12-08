// Web push: pretplate se čuvaju u Vercel Blob (push/<hash>.json), slanje svim pretplatnicima.
import * as webpush from "web-push";
import { put, list, del } from "@vercel/blob";
import { createHash } from "node:crypto";

const PREFIX = "push/";
let podeseno = false;
function podesi() {
  if (podeseno) return true;
  if (!process.env.VAPID_PUBLIC || !process.env.VAPID_PRIVATE) return false;
  webpush.setVapidDetails(process.env.SITE_URL || "https://emanet-ten.vercel.app", process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  return (podeseno = true);
}
const putanja = endpoint => PREFIX + createHash("sha256").update(endpoint).digest("hex").slice(0, 32) + ".json";

export function ispravnaPretplata(s) {
  return s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000
    && s.keys && typeof s.keys.p256dh === "string" && typeof s.keys.auth === "string" && s.keys.p256dh.length < 200 && s.keys.auth.length < 100;
}
export const sacuvaj = s => put(putanja(s.endpoint), JSON.stringify({ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }),
  { access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
export const obrisi = endpoint => del(putanja(endpoint)).catch(() => {});

// Šalje obavijest svima; istekle pretplate (404/410) briše. Vraća broj uspješno poslanih.
export async function posaljiSvima(poruka) {
  if (!podesi()) return 0;
  const { blobs } = await list({ prefix: PREFIX, limit: 1000 });
  const rez = await Promise.allSettled(blobs.map(async b => {
    const s = await fetch(b.url, { cache: "no-store" }).then(r => r.json());
    try { await webpush.sendNotification(s, JSON.stringify(poruka), { TTL: 86400 }); return true; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await del(b.url).catch(() => {}); throw e; }
  }));
  return rez.filter(r => r.status === "fulfilled").length;
}
