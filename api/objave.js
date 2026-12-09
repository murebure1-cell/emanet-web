// Objavljene posmrtnice i stranice sjećanja (Vercel Blob). Čitanje je javno, objava i brisanje traže šifru (ADMIN_SIFRA).
import { put, list, del } from "@vercel/blob";
import { timingSafeEqual, randomBytes } from "node:crypto";
import { posaljiSvima } from "./_push.js";
import { prevediNaNjemacki } from "./_prevod.js";
import { sesija } from "./_tajna.js";

const PREFIX = "posmrtnice/";
const POLJA = { spol: 1, titula: 40, ime: 60, prezime: 60, imeOca: 60, godinaRodjenja: 4, datumSmrti: 10, mjestoSmrti: 80, godinaZivota: 3,
  dzenazaDatum: 10, dzenazaVrijeme: 5, mezarje: 80, mjestoDzenaze: 80, napomena: 600, ozalosceni: 2000, zivot: 4000 };
const SABLONI = ["t-bijela", "t-krem"];
const ID = /^[a-z0-9-]{6,60}$/;

// Objavljivati može ko zna zajedničku šifru ili ko je prijavljen u admin panel.
async function sifraOk(req) {
  if (await sesija(req).catch(() => null)) return true;
  const ocekivana = process.env.ADMIN_SIFRA || "", data = String(req.headers["x-sifra"] || "");
  const a = Buffer.from(ocekivana), b = Buffer.from(data);
  return ocekivana.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}
const odbij = async res => { await new Promise(r => setTimeout(r, 1200)); return res.status(401).json({ error: "Pogrešna šifra za objavu." }); };

async function sve() {
  const { blobs } = await list({ prefix: PREFIX, limit: 1000 });
  const zapisi = await Promise.all(blobs.filter(b => b.pathname.endsWith(".json")).map(b =>
    fetch(`${b.url}?v=${new Date(b.uploadedAt).getTime()}`, { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null)));
  return zapisi.filter(Boolean).sort((x, y) => (y.d.datumSmrti || "").localeCompare(x.d.datumSmrti || "") || y.objavljeno - x.objavljeno);
}

function ocisti(d) {
  if (!d || typeof d !== "object") return null;
  const o = {};
  for (const [k, max] of Object.entries(POLJA)) {
    const v = d[k] == null ? "" : String(d[k]).trim();
    if (v.length > max) return null;
    o[k] = v;
  }
  if (o.spol !== "z") o.spol = "m";
  if (!o.ime || !o.prezime || !/^\d{4}-\d{2}-\d{2}$/.test(o.dzenazaDatum)) return null;
  return o;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const all = await sve();
      if (req.query.id) {
        const x = all.find(z => z.id === req.query.id);
        return x ? res.status(200).json(x) : res.status(404).json({ error: "Nije pronađeno." });
      }
      return res.status(200).json(all);
    }

    if (req.method === "POST") {
      if (!(await sifraOk(req))) return odbij(res);
      const body = req.body || {};
      const d = ocisti(body.d);
      if (!d) return res.status(400).json({ error: "Provjerite podatke: ime, prezime i datum dženaze su obavezni, a tekstovi ne smiju biti predugi." });
      let id = body.id;
      if (id != null && !ID.test(id)) return res.status(400).json({ error: "Neispravan zapis." });
      const stari = id ? (await sve()).find(z => z.id === id) : null;
      if (!stari) id = `${d.ime}-${d.prezime}`.normalize("NFD").replace(/[^\w-]/g, "").toLowerCase().slice(0, 40) + "-" + randomBytes(3).toString("hex");

      let foto = stari ? stari.foto : "";
      if (typeof body.foto === "string" && body.foto.startsWith("data:image/jpeg;base64,")) {
        const buf = Buffer.from(body.foto.slice(23), "base64");
        if (buf.length > 800_000) return res.status(413).json({ error: "Fotografija je prevelika." });
        foto = (await put(`${PREFIX}foto/${id}-${Date.now()}.jpg`, buf, { access: "public", contentType: "image/jpeg", addRandomSuffix: false })).url;
      } else if (!body.foto) foto = "";

      const de = await prevediNaNjemacki(d);
      const zapis = { id, d, ...(de ? { de } : {}), t: SABLONI.includes(body.t) ? body.t : "t-bijela", foto, objavljeno: stari ? stari.objavljeno : Date.now(), izmijenjeno: Date.now() };
      await put(`${PREFIX}${id}.json`, JSON.stringify(zapis), { access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60 });
      if (stari && stari.foto && stari.foto !== foto) await del(stari.foto).catch(() => {});
      // Nova objava (ne izmjena): obavijest svima koji su uključili obavijesti.
      let poslano = 0;
      if (!stari) {
        const [y, m, dd] = d.dzenazaDatum.split("-");
        poslano = await posaljiSvima({ title: "Nova posmrtnica", body: `Preselio${d.spol === "z" ? "la" : ""} je na ahiret ${d.ime} ${d.prezime}. Dženaza ${+dd}. ${+m}. ${y}.${d.mjestoDzenaze ? " u " + d.mjestoDzenaze : ""}`, url: `/sjecanje.html?p=${id}` }).catch(e => (console.error(e), 0));
      }
      return res.status(200).json({ ...zapis, poslano });
    }

    if (req.method === "DELETE") {
      if (!(await sifraOk(req))) return odbij(res);
      const id = req.query.id;
      if (!ID.test(id || "")) return res.status(400).json({ error: "Neispravan zapis." });
      const x = (await sve()).find(z => z.id === id);
      if (!x) return res.status(404).json({ error: "Nije pronađeno." });
      await del([`${PREFIX}${id}.json`, ...(x.foto ? [x.foto] : [])]);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Metoda nije dozvoljena." });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Baza trenutno ne odgovara. Pokušajte ponovo." });
  }
}
