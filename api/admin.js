// Admin panel: prijava osoblja, predmeti (rahmetlije), upiti sa stranice, dokumenti, osoblje i obavijesti.
// Sve radnje idu na /api/admin?a=<radnja>. Osim prijave, sve traži prijavljenog člana osoblja.
import { ID, noviId, spremi, procitaj, sviZapisi, obrisi, svoOsoblje, spremiOsoblje, hesiraj,
  provjeriPrijavu, postaviSesiju, obrisiSesiju, sesija } from "./_tajna.js";
import { ispravnaPretplata, sacuvaj, obrisi as obrisiPretplatu, posaljiSvima } from "./_push.js";

const P = id => `admin/predmeti/${id}`, U = id => `admin/upiti/${id}`, D = (p, d) => `admin/dok/${p}/${d}`;
const STATUSI = ["novo", "dokumenti", "na-putu", "zavrsen"], STATUSI_UPITA = ["novo", "u-toku", "zavrseno"];
const KORACI = [
  ["Dokumenti", "Pasoš rahmetlije"], ["Dokumenti", "Todesbescheinigung (ljekarska potvrda o smrti)"],
  ["Dokumenti", "Sterbeurkunde (izvod iz matične knjige umrlih)"], ["Dokumenti", "Leichenpass"],
  ["Dokumenti", "Sprovodnica iz ambasade / konzulata"], ["Dokumenti", "Potvrda o grobnom mjestu"], ["Dokumenti", "Punomoć porodice"],
  ["Priprema i prevoz", "Gasul i opremanje"], ["Priprema i prevoz", "Kovčeg zapečaćen"], ["Priprema i prevoz", "Vozilo i vozač određeni"],
  ["Priprema i prevoz", "Termin dženaze potvrđen s imamom"], ["Priprema i prevoz", "Posmrtnica objavljena"],
];
// Polja predmeta i najveća dužina teksta.
const POLJA = { ime: 60, prezime: 60, spol: 1, imeOca: 60, godinaRodjenja: 4, datumSmrti: 10, mjestoSmrti: 80,
  kontakt: 80, srodstvo: 40, telefon: 40, od: 80, do: 80, polazak: 16, dolazak: 16,
  dzenazaDatum: 10, dzenazaVrijeme: 5, mezarje: 80, mjestoDzenaze: 80, vozilo: 80, objava: 60 };
const MAX_DOK = 3_000_000, TIPOVI = /^(image\/(jpeg|png|webp)|application\/pdf)$/;

const tekst = (v, max) => { const s = v == null ? "" : String(v).trim(); return s.length > max ? null : s; };
function ociscenaPolja(d) {
  const o = {};
  for (const [k, max] of Object.entries(POLJA)) { const v = tekst(d && d[k], max); if (v === null) return null; o[k] = v; }
  if (o.spol !== "z") o.spol = "m";
  return o;
}
const sazetak = p => ({ id: p.id, status: p.status, ...p.d, gotovo: p.koraci.filter(k => k.gotovo).length, ukupno: p.koraci.length,
  sljedece: (p.koraci.find(k => !k.gotovo) || {}).naziv || "", izmijenjeno: p.izmijenjeno, otvorio: p.otvorio });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const a = String(req.query.a || ""), m = req.method, b = req.body || {};
  // Izmjene samo s ove stranice: drugi sajtovi ne mogu poslati ovo zaglavlje bez CORS dozvole.
  if (m !== "GET" && req.headers["x-emanet"] !== "1") return res.status(403).json({ error: "Zabranjeno." });
  try {
    if (a === "prijava" && m === "POST") {
      const k = await provjeriPrijavu(b.ime, b.lozinka);
      if (!k) { await new Promise(r => setTimeout(r, 1200)); return res.status(401).json({ error: "Pogrešno ime ili lozinka." }); }
      postaviSesiju(res, k);
      return res.status(200).json({ ime: k.ime, prikaz: k.prikaz, uloga: k.uloga });
    }
    if (a === "odjava") { obrisiSesiju(res); return res.status(200).json({ ok: true }); }

    const ja = await sesija(req);
    if (!ja) return res.status(401).json({ error: "Prijavite se ponovo." });
    const kada = Date.now(), ko = ja.prikaz;

    if (a === "ja") return res.status(200).json(ja);

    // ---------- predmeti ----------
    if (a === "predmeti" && m === "GET") {
      const sve = await sviZapisi("admin/predmeti/");
      return res.status(200).json(sve.map(sazetak).sort((x, y) => y.izmijenjeno - x.izmijenjeno));
    }
    if (a === "predmet") {
      const id = String(req.query.id || b.id || "");
      if (m === "GET") {
        const p = ID.test(id) && await procitaj(P(id));
        return p ? res.status(200).json(p) : res.status(404).json({ error: "Predmet nije pronađen." });
      }
      if (m === "POST") {
        const d = ociscenaPolja(b.d);
        if (!d || !d.ime || !d.prezime) return res.status(400).json({ error: "Ime i prezime rahmetlije su obavezni, a tekstovi ne smiju biti predugi." });
        if (!id) {
          const p = { id: noviId(), status: "novo", d, koraci: KORACI.map(([grupa, naziv]) => ({ grupa, naziv, gotovo: false, dok: [] })),
            biljeske: [], otvorio: ko, otvoreno: kada, izmijenjeno: kada, upit: ID.test(b.upit || "") ? b.upit : "" };
          await spremi(P(p.id), p);
          return res.status(200).json(p);
        }
        if (!ID.test(id)) return res.status(400).json({ error: "Neispravan predmet." });
        const p = await procitaj(P(id));
        if (!p) return res.status(404).json({ error: "Predmet nije pronađen." });
        if (b.verzija !== p.izmijenjeno) return res.status(409).json({ error: "Neko je u međuvremenu izmijenio ovaj predmet. Stranica je osvježena, ponovite izmjenu.", predmet: p });
        p.d = d;
        if (STATUSI.includes(b.status)) p.status = b.status;
        p.izmijenjeno = kada;
        await spremi(P(id), p);
        return res.status(200).json(p);
      }
      if (m === "DELETE") {
        if (ja.uloga !== "admin") return res.status(403).json({ error: "Predmet može obrisati samo administrator. Označite ga kao završen." });
        const p = ID.test(id) && await procitaj(P(id));
        if (!p) return res.status(404).json({ error: "Predmet nije pronađen." });
        await obrisi([P(id), ...p.koraci.flatMap(k => k.dok.map(x => D(id, x.id)))]);
        return res.status(200).json({ ok: true });
      }
    }
    // Jedna izmjena unutar predmeta: štikliranje koraka ili nova bilješka (bez sukoba s tuđim izmjenama).
    if (a === "korak" && m === "POST") {
      const p = ID.test(b.id || "") && await procitaj(P(b.id));
      if (!p) return res.status(404).json({ error: "Predmet nije pronađen." });
      if (b.biljeska != null) {
        const t = tekst(b.biljeska, 1000);
        if (!t) return res.status(400).json({ error: "Bilješka je prazna ili preduga." });
        p.biljeske.push({ tekst: t, ko, kad: kada });
      } else {
        const k = p.koraci[b.k];
        if (!k) return res.status(400).json({ error: "Neispravan korak." });
        k.gotovo = !!b.gotovo; k.ko = ko; k.kad = kada;
        if (b.napomena != null) { const t = tekst(b.napomena, 200); if (t === null) return res.status(400).json({ error: "Napomena je preduga." }); k.napomena = t; }
        if (p.status === "novo" && k.gotovo) p.status = "dokumenti";
      }
      p.izmijenjeno = kada;
      await spremi(P(p.id), p);
      return res.status(200).json(p);
    }

    // ---------- dokumenti (šifrovani, otvaraju se samo kroz panel) ----------
    if (a === "dokument") {
      const pid = String(req.query.p || b.p || ""), did = String(req.query.d || b.d || "");
      if (!ID.test(pid)) return res.status(400).json({ error: "Neispravan predmet." });
      if (m === "GET") {
        const p = await procitaj(P(pid)), x = p && p.koraci.flatMap(k => k.dok).find(z => z.id === did);
        const buf = x && await procitaj(D(pid, did), true);
        if (!buf) return res.status(404).json({ error: "Dokument nije pronađen." });
        res.setHeader("Content-Type", x.tip);
        res.setHeader("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(x.ime)}`);
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; plugin-types application/pdf");
        res.statusCode = 200; return res.end(buf);
      }
      const p = await procitaj(P(pid));
      if (!p) return res.status(404).json({ error: "Predmet nije pronađen." });
      if (m === "POST") {
        const k = p.koraci[b.k], ime = tekst(b.ime, 120), tip = String(b.tip || "");
        if (!k || !ime || !TIPOVI.test(tip) || typeof b.podaci !== "string") return res.status(400).json({ error: "Može se priložiti fotografija (JPG, PNG) ili PDF." });
        const buf = Buffer.from(b.podaci, "base64");
        if (buf.length > MAX_DOK) return res.status(413).json({ error: "Dokument je prevelik (najviše 3 MB)." });
        const id = noviId();
        await spremi(D(pid, id), buf);
        k.dok.push({ id, ime, tip, vel: buf.length, ko, kad: kada });
        p.izmijenjeno = kada;
        await spremi(P(pid), p);
        return res.status(200).json(p);
      }
      if (m === "DELETE") {
        const k = p.koraci.find(z => z.dok.some(x => x.id === did));
        if (!k) return res.status(404).json({ error: "Dokument nije pronađen." });
        k.dok = k.dok.filter(x => x.id !== did); p.izmijenjeno = kada;
        await spremi(P(pid), p); await obrisi(D(pid, did));
        return res.status(200).json(p);
      }
    }

    // ---------- upiti ----------
    if (a === "upiti" && m === "GET") {
      const sve = await sviZapisi("admin/upiti/");
      return res.status(200).json(sve.sort((x, y) => y.kad - x.kad));
    }
    if (a === "upit") {
      const id = String(req.query.id || b.id || "");
      const u = ID.test(id) && await procitaj(U(id));
      if (!u) return res.status(404).json({ error: "Upit nije pronađen." });
      if (m === "POST") {
        if (STATUSI_UPITA.includes(b.status)) { u.status = b.status; u.preuzeo = u.preuzeo || ko; }
        if (b.napomena != null) { const t = tekst(b.napomena, 300); if (t === null) return res.status(400).json({ error: "Napomena je preduga." }); u.napomena = t; }
        if (ID.test(b.predmet || "")) { u.predmet = b.predmet; u.status = "zavrseno"; u.preuzeo = u.preuzeo || ko; }
        await spremi(U(id), u);
        return res.status(200).json(u);
      }
      if (m === "DELETE") { await obrisi(U(id)); return res.status(200).json({ ok: true }); }
    }

    // ---------- obavijesti ----------
    if (a === "pretplata" && m === "POST") {
      if (!ispravnaPretplata(b.pretplata)) return res.status(400).json({ error: "Neispravna pretplata." });
      await sacuvaj(b.pretplata, "admin/push/");
      return res.status(200).json({ ok: true });
    }
    if (a === "pretplata" && m === "DELETE") {
      if (ispravnaPretplata(b.pretplata)) await obrisiPretplatu(b.pretplata.endpoint, "admin/push/");
      return res.status(200).json({ ok: true });
    }
    if (a === "obavijest" && m === "POST") {
      const naslov = tekst(b.naslov, 60), poruka = tekst(b.tekst, 200);
      if (!naslov || !poruka) return res.status(400).json({ error: "Upišite naslov (do 60 znakova) i tekst (do 200 znakova)." });
      const poslano = await posaljiSvima({ title: naslov, body: poruka, url: "/" });
      return res.status(200).json({ poslano });
    }

    // ---------- osoblje ----------
    if (a === "lozinka" && m === "POST") {
      if (ja.ime === "admin") return res.status(400).json({ error: "Lozinka administratora je ADMIN_SIFRA na serveru i mijenja se tamo." });
      if (!(await provjeriPrijavu(ja.ime, b.stara))) return res.status(401).json({ error: "Stara lozinka nije tačna." });
      const nova = String(b.nova || "");
      if (nova.length < 8 || nova.length > 200) return res.status(400).json({ error: "Nova lozinka mora imati najmanje 8 znakova." });
      const o = await svoOsoblje(), k = o.find(x => x.ime === ja.ime);
      k.hes = hesiraj(nova); await spremiOsoblje(o);
      postaviSesiju(res, await provjeriPrijavu(ja.ime, nova));
      return res.status(200).json({ ok: true });
    }
    if (a === "osoblje") {
      if (ja.uloga !== "admin") return res.status(403).json({ error: "Osobljem upravlja samo administrator." });
      const o = await svoOsoblje();
      if (m === "GET") return res.status(200).json(o.map(({ ime, prikaz, uloga, dodano }) => ({ ime, prikaz, uloga, dodano })));
      if (m === "POST") {
        const ime = String(b.ime || "").trim().toLowerCase(), prikaz = tekst(b.prikaz, 60), lozinka = String(b.lozinka || "");
        if (!/^[a-z0-9._-]{2,30}$/.test(ime) || ime === "admin") return res.status(400).json({ error: "Korisničko ime: 2–30 malih slova ili brojeva, bez razmaka (npr. ishak)." });
        if (!prikaz) return res.status(400).json({ error: "Upišite ime i prezime." });
        const k = o.find(x => x.ime === ime);
        if (!k && lozinka.length < 8) return res.status(400).json({ error: "Lozinka mora imati najmanje 8 znakova." });
        if (lozinka && (lozinka.length < 8 || lozinka.length > 200)) return res.status(400).json({ error: "Lozinka mora imati najmanje 8 znakova." });
        const uloga = b.uloga === "admin" ? "admin" : "osoblje";
        if (k) { k.prikaz = prikaz; k.uloga = uloga; if (lozinka) k.hes = hesiraj(lozinka); }
        else o.push({ ime, prikaz, uloga, hes: hesiraj(lozinka), dodano: kada });
        await spremiOsoblje(o);
        return res.status(200).json({ ok: true });
      }
      if (m === "DELETE") {
        await spremiOsoblje(o.filter(x => x.ime !== String(req.query.ime || "")));
        return res.status(200).json({ ok: true });
      }
    }

    return res.status(400).json({ error: "Nepoznata radnja." });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Baza trenutno ne odgovara. Pokušajte ponovo." });
  }
}
