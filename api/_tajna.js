// Zajedničko za admin panel: šifrovano spremanje u Vercel Blob, prijava osoblja i sesija u kolačiću.
// Blob spremište je javno po adresi, zato je sve pod admin/ šifrovano (AES-256-GCM) i ima nasumične nazive.
import { put, list, del } from "@vercel/blob";
import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";

// shortcut: ključ je izveden iz ADMIN_SIFRA; ako se ta šifra promijeni, stari predmeti i upiti se više ne mogu pročitati.
// Kad se doda posebna varijabla ADMIN_KLJUC, prije promjene šifre treba prešifrovati podatke.
const tajna = () => {
  const s = process.env.ADMIN_KLJUC || process.env.ADMIN_SIFRA || "";
  if (s.length < 8) throw new Error("ADMIN_SIFRA nije podešena");
  return s;
};
const kljuc = svrha => Buffer.from(hkdfSync("sha256", tajna(), "emanet-admin", svrha, 32));

export function zakljucaj(buf) {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", kljuc("podaci"), iv);
  const tijelo = Buffer.concat([c.update(buf), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), tijelo]);
}
export function otkljucaj(buf) {
  const d = createDecipheriv("aes-256-gcm", kljuc("podaci"), buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
}

export const noviId = () => randomBytes(12).toString("hex");
export const ID = /^[a-f0-9]{24}$/;

// ---------- Blob ----------
// Zapis se nikad ne prepisuje: svaka izmjena je nova datoteka <kljuc>/<vrijeme>-<nasumično>.bin, a čita se najnovija.
// Prepisana datoteka se zbog keša zna još neko vrijeme čitati stara, pa bi se izmjene gubile.
const verzija = () => Date.now().toString(36).padStart(10, "0") + "-" + randomBytes(4).toString("hex");
const najnovije = blobs => {
  const po = new Map();
  for (const b of blobs) { const k = b.pathname.slice(0, b.pathname.lastIndexOf("/")); (po.get(k) || po.set(k, []).get(k)).push(b); }
  for (const l of po.values()) l.sort((x, y) => y.pathname.localeCompare(x.pathname));
  return po; // kljuc -> verzije, najnovija prva
};
async function sveVerzije(prefix) {
  const sve = []; let cursor;
  do { const r = await list({ prefix, limit: 1000, cursor }); sve.push(...r.blobs); cursor = r.hasMore ? r.cursor : null; } while (cursor);
  return sve.filter(b => b.pathname.endsWith(".bin"));
}
export async function spremi(kljuc, podaci) {
  const buf = Buffer.isBuffer(podaci) ? podaci : Buffer.from(JSON.stringify(podaci));
  await put(`${kljuc}/${verzija()}.bin`, zakljucaj(buf), { access: "public", contentType: "application/octet-stream", addRandomSuffix: false });
  // Stare verzije se brišu; zadnje dvije ostaju za onoga ko upravo čita.
  const stare = ((najnovije(await sveVerzije(kljuc + "/")).get(kljuc)) || []).slice(2);
  if (stare.length) await del(stare.map(b => b.url)).catch(() => {});
}
async function preuzmi(b) {
  const r = await fetch(b.url, { cache: "no-store" });
  if (!r.ok) return null;
  return otkljucaj(Buffer.from(await r.arrayBuffer()));
}
export async function procitaj(kljuc, sirovo = false) {
  const v = najnovije(await sveVerzije(kljuc + "/")).get(kljuc);
  const buf = v && await preuzmi(v[0]);
  return buf ? (sirovo ? buf : JSON.parse(buf.toString("utf8"))) : null;
}
// Svi zapisi neposredno ispod prefiksa (npr. admin/predmeti/), svaki u najnovijoj verziji.
export async function sviZapisi(prefix) {
  const po = najnovije(await sveVerzije(prefix));
  const sve = await Promise.all([...po].filter(([k]) => !k.slice(prefix.length).includes("/"))
    .map(([, v]) => preuzmi(v[0]).then(x => x && JSON.parse(x.toString("utf8"))).catch(() => null)));
  return sve.filter(Boolean);
}
export async function obrisi(kljucevi) {
  const sve = (await Promise.all(kljucevi.map(k => sveVerzije(k + "/")))).flat();
  if (sve.length) await del(sve.map(b => b.url)).catch(() => {});
}

// ---------- osoblje ----------
// Vlasnik se uvijek prijavljuje imenom "admin" i šifrom ADMIN_SIFRA; ostale dodaje on u panelu.
const OSOBLJE = "admin/osoblje";
export const svoOsoblje = async () => (await procitaj(OSOBLJE)) || [];
export const spremiOsoblje = o => spremi(OSOBLJE, o);
export function hesiraj(lozinka) {
  const so = randomBytes(16);
  return so.toString("hex") + ":" + scryptSync(lozinka, so, 32).toString("hex");
}
function provjeriHes(lozinka, hes) {
  const [so, h] = String(hes).split(":");
  if (!so || !h) return false;
  const a = scryptSync(lozinka, Buffer.from(so, "hex"), 32), b = Buffer.from(h, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
const jednako = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
const otisak = s => createHash("sha256").update(s).digest("hex").slice(0, 12);

// Vraća {ime, uloga, v} ako su ime i lozinka ispravni, inače null.
export async function provjeriPrijavu(ime, lozinka) {
  ime = String(ime || "").trim().toLowerCase(); lozinka = String(lozinka || "");
  if (!ime || !lozinka || lozinka.length > 200) return null;
  if (ime === "admin") return jednako(lozinka, process.env.ADMIN_SIFRA || "\0") ? { ime: "admin", prikaz: "Administrator", uloga: "admin", v: otisak(process.env.ADMIN_SIFRA) } : null;
  const k = (await svoOsoblje()).find(o => o.ime === ime);
  return k && provjeriHes(lozinka, k.hes) ? { ime: k.ime, prikaz: k.prikaz, uloga: k.uloga, v: otisak(k.hes) } : null;
}

// ---------- sesija ----------
const KOLACIC = "emanet_adm", TRAJANJE = 12 * 3600;
const potpis = s => createHmac("sha256", kljuc("sesija")).update(s).digest("base64url");
export function postaviSesiju(res, k) {
  const tijelo = Buffer.from(JSON.stringify({ i: k.ime, v: k.v, e: Math.floor(Date.now() / 1000) + TRAJANJE })).toString("base64url");
  res.setHeader("Set-Cookie", `${KOLACIC}=${tijelo}.${potpis(tijelo)}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${TRAJANJE}`);
}
export const obrisiSesiju = res => res.setHeader("Set-Cookie", `${KOLACIC}=; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);

// Vraća prijavljenog člana osoblja ili null. Promjena lozinke ili brisanje osobe odmah poništava sesiju.
export async function sesija(req) {
  const m = String(req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${KOLACIC}=([\\w-]+)\\.([\\w-]+)`));
  if (!m || !jednako(m[2], potpis(m[1]))) return null;
  let p; try { p = JSON.parse(Buffer.from(m[1], "base64url").toString("utf8")); } catch { return null; }
  if (!p.e || p.e < Date.now() / 1000) return null;
  if (p.i === "admin") return p.v === otisak(process.env.ADMIN_SIFRA || "") ? { ime: "admin", prikaz: "Administrator", uloga: "admin" } : null;
  const k = (await svoOsoblje()).find(o => o.ime === p.i);
  return k && otisak(k.hes) === p.v ? { ime: k.ime, prikaz: k.prikaz, uloga: k.uloga } : null;
}
