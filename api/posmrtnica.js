// Serverska funkcija (Vercel): iz slobodnog teksta porodice izvlači podatke za posmrtnicu pomoću Claudea.
// Ključ: varijabla okruženja ANTHROPIC_API_KEY u postavkama hostinga. Bez nje stranica koristi lokalno prepoznavanje.
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const Posmrtnica = z.object({
  spol: z.enum(["m", "z"]),
  titula: z.string(),
  ime: z.string(),
  prezime: z.string(),
  imeOca: z.string(),
  godinaRodjenja: z.string(),
  datumSmrti: z.string(),
  mjestoSmrti: z.string(),
  godinaZivota: z.string(),
  dzenazaDatum: z.string(),
  dzenazaVrijeme: z.string(),
  mezarje: z.string(),
  mjestoDzenaze: z.string(),
  napomena: z.string(),
  ozalosceni: z.string(),
  zivot: z.string(),
});

const SYSTEM = `Izvlačiš podatke za muslimansku posmrtnicu iz poruke porodice (bosanski, hrvatski, srpski ili njemački jezik).
Vrati samo podatke koji stoje u tekstu; ništa ne izmišljaj. Za podatak kojeg nema vrati prazan string.
Pravila za polja:
- spol: "z" ako je preminula žena, inače "m".
- titula: npr. "hadži", "hafiz", "ef.", samo ako je navedena.
- ime, prezime: ime i prezime preminule osobe, s velikim početnim slovom.
- imeOca: ime oca u genitivu, kako ide u zagradu na posmrtnici (Mehmed -> "Mehmeda", Salko -> "Salke", Alija -> "Alije").
- godinaRodjenja: četiri cifre.
- datumSmrti, dzenazaDatum: u obliku YYYY-MM-DD. Ako godina nije navedena, uzmi godinu iz drugog datuma u tekstu.
- dzenazaVrijeme: u obliku HH:MM (24 sata).
- mjestoSmrti, mjestoDzenaze: u lokativu, kako ide iza "u" (Beč -> "Beču", Sapna -> "Sapni", Tuzla -> "Tuzli").
- godinaZivota: samo ako je izričito navedena.
- mezarje: naziv mezarja bez riječi "mezarje".
- napomena: dodatna obavijest, npr. gdje se klanja dženaza-namaz prije prevoza; jedna ili dvije rečenice, ispravljenog pravopisa.
- ozalosceni: popis ožalošćenih, ispravljenog pravopisa, odvojen zarezima.
- zivot: samo ako porodica piše o životu preminulog (po čemu je bio poznat, dobra djela, vakuf, sadaka, hadž, posao, porodica): 2 do 4 dostojanstvene rečenice u trećem licu, počni s "Rahmetli". Ništa ne dodaji čega nema u tekstu.`;

let client; // pravi se tek kad zatreba, da funkcija ne padne kad ključ još nije podešen

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Dozvoljen je samo POST." });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "AI ključ nije podešen na serveru." });
  client ??= new Anthropic();
  const tekst = typeof req.body?.tekst === "string" ? req.body.tekst.trim() : "";
  if (!tekst || tekst.length > 4000) return res.status(400).json({ error: "Tekst je prazan ili duži od 4000 znakova." });

  try {
    const r = await client.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      system: SYSTEM,
      output_config: { effort: "low", format: zodOutputFormat(Posmrtnica) },
      messages: [{ role: "user", content: tekst }],
    });
    if (r.stop_reason === "refusal" || !r.parsed_output) {
      return res.status(502).json({ error: "Podaci nisu prepoznati. Popunite polja ručno." });
    }
    return res.status(200).json(r.parsed_output);
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "Previše zahtjeva, pokušajte za minut." });
    if (e instanceof Anthropic.AuthenticationError) return res.status(500).json({ error: "AI ključ nije podešen na serveru." });
    if (e instanceof Anthropic.APIError) return res.status(502).json({ error: "AI servis trenutno ne odgovara." });
    throw e;
  }
}
