// Javni upit sa stranice ("Zatražite prevoz"): sprema se šifrovano za admin panel, a osoblju stiže obavijest.
import { noviId, spremi } from "./_tajna.js";
import { posaljiSvima } from "./_push.js";

const POLJA = { ime: 80, telefon: 40, od: 80, do: 80, poruka: 1000, jezik: 2 };
// shortcut: ograničenje po IP-u živi u memoriji jednog servera; za više servera trebalo bi ga držati u bazi.
const zadnji = new Map();

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Metoda nije dozvoljena." });
  const b = req.body || {};
  if (b.web) return res.status(200).json({ ok: true }); // skriveno polje koje popunjavaju samo robotski programi
  const u = {};
  for (const [k, max] of Object.entries(POLJA)) {
    const v = b[k] == null ? "" : String(b[k]).trim();
    if (v.length > max) return res.status(400).json({ error: "Tekst je predug." });
    u[k] = v;
  }
  if (!u.ime || !/^[+\d][\d\s()/.-]{5,}$/.test(u.telefon)) return res.status(400).json({ error: "Upišite ime i broj telefona da vas možemo nazvati." });

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim(), sad = Date.now();
  const lista = (zadnji.get(ip) || []).filter(t => sad - t < 3600_000);
  if (lista.length >= 5) return res.status(429).json({ error: "Poslali ste više upita. Nazovite nas na +43 650 531 25 58." });
  if (zadnji.size > 5000) zadnji.clear();
  zadnji.set(ip, [...lista, sad]);

  try {
    const id = noviId();
    await spremi(`admin/upiti/${id}`, { id, ...u, status: "novo", kad: sad });
    const relacija = [u.od, u.do].filter(Boolean).join(" → ");
    await posaljiSvima({ title: "Novi upit sa stranice", body: `${u.ime}${relacija ? " · " + relacija : ""}`, url: "/admin.html#upiti" }, "admin/push/").catch(e => console.error(e));
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Upit trenutno nije poslan. Nazovite nas na +43 650 531 25 58." });
  }
}
