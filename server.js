// Server za hosting u Dockeru (OctaDeploy): poslužuje stranicu i /api funkcije bez Vercela.
// Iste api/*.js datoteke rade i na Vercelu; ovdje im dajemo req.body, req.query, res.status() i res.json().
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PORT = process.env.PORT || 3000;
const API = {
  "/api/objave": () => import("./api/objave.js"),
  "/api/pretplata": () => import("./api/pretplata.js"),
  "/api/posmrtnica": () => import("./api/posmrtnica.js"),
  "/api/admin": () => import("./api/admin.js"),
  "/api/upit": () => import("./api/upit.js"),
};
// Javno se poslužuje samo ovo; šifre, node_modules i kod servera nisu dostupni.
const JAVNO = /^\/(index\.html|posmrtnice\.html|izrada\.html|admin\.html|sjecanje\.html|manifest\.webmanifest|sw\.js|(assets|css|js|dokumenti)\/[\w\-./]+)$/;
const TIP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".pdf": "application/pdf", ".ico": "image/x-icon" };
const MAX_TIJELO = 5 * 1024 * 1024;

function citajTijelo(req) {
  return new Promise((ok, greska) => {
    let n = 0; const dijelovi = [];
    req.on("data", c => { n += c.length; if (n > MAX_TIJELO) { greska(Object.assign(new Error("preveliko"), { kod: 413 })); req.destroy(); } else dijelovi.push(c); });
    req.on("end", () => ok(Buffer.concat(dijelovi).toString("utf8")));
    req.on("error", greska);
  });
}

async function api(req, res, ucitaj, url) {
  res.status = c => { res.statusCode = c; return res; };
  res.json = o => { if (!res.getHeader("Content-Type")) res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(o)); return res; };
  req.query = Object.fromEntries(url.searchParams);
  if (req.method !== "GET" && req.method !== "HEAD") {
    const t = await citajTijelo(req);
    try { req.body = t ? JSON.parse(t) : {}; } catch { return res.status(400).json({ error: "Neispravan JSON." }); }
  }
  const { default: handler } = await ucitaj();
  await handler(req, res);
}

async function staticno(req, res, put) {
  if (put === "/") put = "/index.html";
  if (!JAVNO.test(put) || put.includes("..")) { res.statusCode = 404; return res.end("Nije pronađeno"); }
  const datoteka = normalize(join(ROOT, put));
  try {
    if (!(await stat(datoteka)).isFile()) throw 0;
    const tijelo = await readFile(datoteka), ext = extname(datoteka);
    res.setHeader("Content-Type", TIP[ext] || "application/octet-stream");
    res.setHeader("Cache-Control", ext === ".html" || put === "/sw.js" ? "no-cache" : "public, max-age=86400");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.end(req.method === "HEAD" ? undefined : tijelo);
  } catch { res.statusCode = 404; res.end("Nije pronađeno"); }
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    const ucitaj = API[url.pathname];
    if (ucitaj) return await api(req, res, ucitaj, url);
    if (req.method !== "GET" && req.method !== "HEAD") { res.statusCode = 405; return res.end(); }
    await staticno(req, res, decodeURIComponent(url.pathname));
  } catch (e) {
    console.error(e);
    if (!res.headersSent) { res.statusCode = e.kod || 500; res.setHeader("Content-Type", "application/json; charset=utf-8"); }
    res.end(JSON.stringify({ error: e.kod === 413 ? "Zahtjev je prevelik." : "Greška na serveru." }));
  }
}).listen(PORT, () => console.log(`EMANET radi na portu ${PORT}`));
