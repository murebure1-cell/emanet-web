// Prijevod unosa porodice na njemački pri objavi (jednom po objavi, ne pri svakom otvaranju).
// Bez ANTHROPIC_API_KEY vraća null, pa njemačka stranica prikazuje izvorni bosanski tekst.
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const Prevod = z.object({ zivot: z.string(), napomena: z.string(), ozalosceni: z.string(), mjestoSmrti: z.string(), mjestoDzenaze: z.string() });
const SYSTEM = `Prevodiš tekstove s muslimanske posmrtnice i stranice sjećanja s bosanskog na njemački (austrijski standard, dostojanstven ton).
- zivot, napomena: prirodan njemački; vjerske pojmove prevedi razumljivo, a izvorni izraz možeš dodati u zagradi (npr. "Totengebet (Dženaza)").
- ozalosceni: prevedi srodstvo (supruga -> Ehefrau, sinovi -> Söhne...), imena ostavi kako jesu.
- mjestoSmrti, mjestoDzenaze: naziv mjesta u nominativu na njemačkom (Beču -> Wien, Sapni -> Sapna).
Ništa ne dodaji i ne izostavljaj. Prazno polje ostaje prazno.`;

let client;
export async function prevediNaNjemacki(d) {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const ulaz = { zivot: d.zivot, napomena: d.napomena, ozalosceni: d.ozalosceni, mjestoSmrti: d.mjestoSmrti, mjestoDzenaze: d.mjestoDzenaze };
  if (!Object.values(ulaz).some(Boolean)) return null;
  client ??= new Anthropic();
  try {
    const r = await client.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 6000,
      system: SYSTEM,
      output_config: { effort: "low", format: zodOutputFormat(Prevod) },
      messages: [{ role: "user", content: JSON.stringify(ulaz) }],
    });
    return r.stop_reason === "refusal" ? null : r.parsed_output || null;
  } catch (e) {
    console.error("prijevod", e);
    return null; // objava ne smije pasti zbog prijevoda
  }
}
