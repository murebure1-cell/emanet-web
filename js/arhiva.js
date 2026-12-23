// Arhiva ispraćaja (sa stare stranice) i objave iz alata za posmrtnice. Koriste je početna, posmrtnice i sjećanje.
const ARHIVA = [
  {id: 'mustafa-ahmetovic', spol: 'm', ime: 'Mustafa', prezime: 'Ahmetović', godinaRodjenja: '1963', godinaSmrti: '2021', datum: '2021-05-24',
    zivot: 'Rahmetli Mustafa Ahmetović ispraćen je na ahiret uz veliki broj vjernika, rodbine i prijatelja iz cijelog Podrinja.\nNjegova dženaza pokazala je koliko je ljudi zadužio i koliko su ga voljeli oni koji su ga poznavali.',
    zivot_de: 'Der verstorbene Mustafa Ahmetović wurde von zahlreichen Gläubigen, Verwandten und Freunden aus dem ganzen Podrinje-Gebiet verabschiedet.\nSeine Beerdigung zeigte, wie vielen Menschen er Gutes getan hatte und wie sehr ihn alle liebten, die ihn kannten.'},
  {id: 'jasminka-huremovic', spol: 'z', ime: 'Jasminka', prezime: 'Huremović', godinaRodjenja: '', godinaSmrti: '2021', datum: '2021-02-17',
    zivot: 'Rahmetli Jasminka Huremović bila je rodom iz Orahove kod Gradiške.\nDženaza joj je obavljena na islamskom mezarju u Beču, gdje je proživjela dio svog života.',
    zivot_de: 'Die verstorbene Jasminka Huremović stammte aus Orahova bei Gradiška.\nSie wurde auf dem islamischen Friedhof in Wien beerdigt, wo sie einen Teil ihres Lebens verbracht hatte.'},
  {id: 'smajo-alic', spol: 'm', ime: 'Smajo', prezime: 'Alić', godinaRodjenja: '1954', godinaSmrti: '2020', datum: '2020-10-27',
    zivot: 'Rahmetli Smajo Alić iz Sapne bio je poznat kao humanista i čovjek darežljive ruke.\nRado je pomagao onima kojima je bilo teško, i po tom dobru ga se njegova Sapna sjeća.',
    zivot_de: 'Der verstorbene Smajo Alić aus Sapna war als Menschenfreund mit offener Hand bekannt.\nEr half gerne allen, denen es schwer ging, und für diese Güte erinnert sich seine Sapna an ihn.'},
  {id: 'nevzat-ademoski', spol: 'm', titula: 'hadži', ime: 'Nevzat', prezime: 'Ademoski', godinaRodjenja: '1966', godinaSmrti: '2020', datum: '2020-10-25',
    zivot: 'Rahmetli hadži Nevzat Ademoski obavio je hadž i živio je u Beču.\nDženaza-namaz klanjan mu je u Beču, a potom je ispraćen u rodnu Plasnicu u Sjevernoj Makedoniji.',
    zivot_de: 'Der verstorbene Hadschi Nevzat Ademoski hatte die Pilgerfahrt verrichtet und lebte in Wien.\nDas Totengebet wurde in Wien verrichtet, danach wurde er in sein Heimatdorf Plasnica in Nordmazedonien überführt.'},
  {id: 'munib-nurkovic', spol: 'm', ime: 'Munib', prezime: 'Nurković', godinaRodjenja: '1982', godinaSmrti: '2020', datum: '2020-10-22',
    zivot: 'Rahmetli Munib Nurković preselio je mlad, u 38. godini.\nDženaza-namaz klanjan mu je u Beču, a ukopan je u svom rodnom Sandžaku.',
    zivot_de: 'Der verstorbene Munib Nurković ist jung verstorben, im 38. Lebensjahr.\nDas Totengebet wurde in Wien verrichtet, beerdigt wurde er in seiner Heimat, dem Sandžak.'},
  {id: 'besim-mujcic', spol: 'm', ime: 'Besim', prezime: 'Mujčić', godinaRodjenja: '1954', godinaSmrti: '2020', datum: '2020-06-24',
    zivot: 'Rahmetli Besim Mujčić ispraćen je iz džemata Zem-Zem u Mistelbachu, u Donjoj Austriji, gdje su ga poznavali kao čovjeka džemata.',
    zivot_de: 'Der verstorbene Besim Mujčić wurde aus der Gemeinde Zem-Zem in Mistelbach in Niederösterreich verabschiedet, wo man ihn als Mann der Gemeinde kannte.'},
];
// Objave iz baze (svim posjetiocima isto); bez interneta prazno.
const ucitajObjave = () => fetch('/api/objave', {cache: 'no-store'}).then(r => r.ok ? r.json() : []).catch(() => []);
const MJESECI = ['januar','februar','mart','april','maj','juni','juli','august','septembar','oktobar','novembar','decembar'];
const datumRijecima = v => { if (!v) return ''; const [y, m, d] = v.split('-'); return jezikDE ? `${+d}. ${MJESECI_DE[m - 1]} ${y}` : `${+d}. ${MJESECI[m - 1]} ${y}.`; };
const escH = s => String(s || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// Jedinstven popis za prikaz: objave iz baze, pa arhiva.
async function svaSjecanja() {
  const objave = (await ucitajObjave()).map(x => ({
    url: 'sjecanje.html?p=' + encodeURIComponent(x.id), spol: x.d.spol, titula: x.d.titula, ime: x.d.ime, prezime: x.d.prezime,
    godinaRodjenja: x.d.godinaRodjenja, godinaSmrti: (x.d.datumSmrti || '').slice(0, 4), datum: x.d.datumSmrti, zivot: (jezikDE && x.de && x.de.zivot) || x.d.zivot || '', mjestoDzenaze: jezikDE && x.de && x.de.mjestoDzenaze, foto: x.foto, objava: x}));
  return objave.concat(ARHIVA.map(a => ({...a, zivot: jezikDE ? a.zivot_de : a.zivot, url: 'sjecanje.html?a=' + a.id})));
}
// Zajednički ispis jedne posmrtnice (početna i spisak posmrtnica).
const DANI = ['nedjelju','ponedjeljak','utorak','srijedu','četvrtak','petak','subotu'];
const punoIme = x => escH([x.titula, x.ime, x.prezime].filter(Boolean).join(' '));
const godineZivota = x => escH([x.godinaRodjenja, x.godinaSmrti].filter(Boolean).join(' – '));
function redDzenaze(x) {
  const d = x.objava && x.objava.d;
  if (!d || !d.dzenazaDatum) return (jezikDE ? 'Verabschiedet am ' : 'Ispraćaj ') + datumRijecima(x.datum);
  const [g, m, dd] = d.dzenazaDatum.split('-').map(Number), dan = (jezikDE ? DANI_DE : DANI)[new Date(g, m - 1, dd).getDay()];
  return escH(jezikDE
    ? `Beerdigung am ${dan}, ${dd}. ${m}. ${g}${d.dzenazaVrijeme ? ` um ${d.dzenazaVrijeme} Uhr` : ''}${d.mjestoDzenaze ? ` in ${x.mjestoDzenaze || mjestoDE(d.mjestoDzenaze)}` : ''}`
    : `Dženaza u ${dan}, ${dd}. ${m}. ${g}.${d.dzenazaVrijeme ? ` u ${d.dzenazaVrijeme}` : ''}${d.mjestoDzenaze ? ` u ${d.mjestoDzenaze}` : ''}`);
}
