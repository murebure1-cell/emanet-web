// Pretplata na obavijesti: GET daje javni ključ, POST sprema pretplatu, DELETE je briše.
import { ispravnaPretplata, sacuvaj, obrisi } from "./_push.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      if (!process.env.VAPID_PUBLIC) return res.status(503).json({ error: "Obavijesti nisu podešene." });
      return res.status(200).json({ kljuc: process.env.VAPID_PUBLIC });
    }
    const s = req.body && req.body.pretplata;
    if (!ispravnaPretplata(s)) return res.status(400).json({ error: "Neispravna pretplata." });
    if (req.method === "POST") { await sacuvaj(s); return res.status(200).json({ ok: true }); }
    if (req.method === "DELETE") { await obrisi(s.endpoint); return res.status(200).json({ ok: true }); }
    return res.status(405).json({ error: "Metoda nije dozvoljena." });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Pretplata trenutno ne radi." });
  }
}
