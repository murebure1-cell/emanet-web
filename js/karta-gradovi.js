// Države i gradovi za izbor polazišta i odredišta: [bosanski, njemački (ako se razlikuje), lat, lon].
// ne: naziv države u karta-granice.js; avion: prevoz se organizuje avionom (ostrvo).
const DRZAVE = [
  // zapadni Balkan
  {k: 'BA', bs: 'Bosna i Hercegovina', de: 'Bosnien und Herzegowina', ne: 'Bosnia and Herz.', g: [
    ['Sapna', '', 44.49, 19.00], ['Tuzla', '', 44.54, 18.67], ['Sarajevo', '', 43.86, 18.41], ['Zenica', '', 44.20, 17.91], ['Mostar', '', 43.34, 17.81],
    ['Banja Luka', '', 44.77, 17.19], ['Bihać', '', 44.82, 15.87], ['Cazin', '', 44.97, 15.94], ['Velika Kladuša', '', 45.18, 15.81], ['Zvornik', '', 44.39, 19.10],
    ['Kalesija', '', 44.44, 18.88], ['Živinice', '', 44.45, 18.65], ['Lukavac', '', 44.54, 18.53], ['Gračanica', '', 44.70, 18.31], ['Srebrenik', '', 44.71, 18.49],
    ['Kladanj', '', 44.23, 18.69], ['Srebrenica', '', 44.10, 19.30], ['Brčko', '', 44.87, 18.81], ['Bijeljina', '', 44.76, 19.21], ['Doboj', '', 44.73, 18.09],
    ['Tešanj', '', 44.61, 17.99], ['Maglaj', '', 44.55, 18.10], ['Zavidovići', '', 44.45, 18.15], ['Visoko', '', 43.99, 18.18], ['Kakanj', '', 44.13, 18.12],
    ['Travnik', '', 44.23, 17.66], ['Bugojno', '', 44.06, 17.45], ['Donji Vakuf', '', 44.14, 17.40], ['Prusac', '', 44.10, 17.39], ['Jajce', '', 44.34, 17.27],
    ['Konjic', '', 43.65, 17.96], ['Goražde', '', 43.67, 18.98], ['Foča', '', 43.51, 18.78], ['Livno', '', 43.83, 17.01], ['Sanski Most', '', 44.77, 16.67],
    ['Prijedor', '', 44.98, 16.71], ['Trebinje', '', 42.71, 18.34], ['Stolac', '', 43.08, 17.96]]},
  {k: 'RS', bs: 'Srbija', de: 'Serbien', ne: 'Serbia', g: [
    ['Beograd', 'Belgrad', 44.79, 20.45], ['Novi Pazar', '', 43.14, 20.51], ['Tutin', '', 42.99, 20.34], ['Sjenica', '', 43.27, 20.00], ['Prijepolje', '', 43.39, 19.65],
    ['Priboj', '', 43.58, 19.53], ['Nova Varoš', '', 43.46, 19.81], ['Novi Sad', '', 45.27, 19.83], ['Niš', '', 43.32, 21.90], ['Kragujevac', '', 44.01, 20.91], ['Subotica', '', 46.10, 19.67]]},
  {k: 'ME', bs: 'Crna Gora', de: 'Montenegro', ne: 'Montenegro', g: [
    ['Podgorica', '', 42.44, 19.26], ['Rožaje', '', 42.84, 20.17], ['Plav', '', 42.60, 19.94], ['Gusinje', '', 42.56, 19.83], ['Bijelo Polje', '', 43.04, 19.75],
    ['Berane', '', 42.84, 19.87], ['Pljevlja', '', 43.36, 19.36], ['Ulcinj', '', 41.93, 19.22], ['Bar', '', 42.09, 19.10], ['Nikšić', '', 42.77, 18.94]]},
  {k: 'XK', bs: 'Kosovo', de: 'Kosovo', ne: 'Kosovo', g: [
    ['Priština', 'Pristina', 42.66, 21.17], ['Prizren', '', 42.21, 20.74], ['Peć', 'Peja', 42.66, 20.29], ['Đakovica', 'Gjakova', 42.38, 20.43], ['Mitrovica', '', 42.89, 20.87],
    ['Gnjilane', 'Gjilan', 42.46, 21.47], ['Uroševac', 'Ferizaj', 42.37, 21.16], ['Dragaš', 'Dragash', 42.06, 20.65]]},
  {k: 'MK', bs: 'Sjeverna Makedonija', de: 'Nordmazedonien', ne: 'Macedonia', g: [
    ['Skoplje', 'Skopje', 42.00, 21.43], ['Tetovo', '', 42.01, 20.97], ['Gostivar', '', 41.80, 20.91], ['Kumanovo', '', 42.13, 21.71], ['Struga', '', 41.18, 20.68],
    ['Ohrid', '', 41.12, 20.80], ['Debar', '', 41.52, 20.52], ['Kičevo', '', 41.51, 20.96], ['Bitola', '', 41.03, 21.33], ['Plasnica', '', 41.47, 21.13]]},
  {k: 'AL', bs: 'Albanija', de: 'Albanien', ne: 'Albania', g: [
    ['Tirana', '', 41.33, 19.82], ['Drač', 'Durrës', 41.32, 19.45], ['Skadar', 'Shkodra', 42.07, 19.51], ['Elbasan', '', 41.11, 20.08], ['Kukës', '', 42.08, 20.42]]},
  {k: 'HR', bs: 'Hrvatska', de: 'Kroatien', ne: 'Croatia', g: [
    ['Zagreb', '', 45.81, 15.98], ['Split', '', 43.51, 16.44], ['Rijeka', '', 45.33, 14.44], ['Osijek', '', 45.55, 18.69], ['Zadar', '', 44.12, 15.23],
    ['Slavonski Brod', '', 45.16, 18.02], ['Sisak', '', 45.47, 16.38], ['Dubrovnik', '', 42.65, 18.09]]},
  {k: 'SI', bs: 'Slovenija', de: 'Slowenien', ne: 'Slovenia', g: [
    ['Ljubljana', 'Laibach', 46.06, 14.51], ['Maribor', '', 46.55, 15.65], ['Celje', 'Cilli', 46.24, 15.27], ['Jesenice', '', 46.43, 14.06], ['Velenje', '', 46.36, 15.11], ['Kranj', 'Krainburg', 46.24, 14.36]]},
  // EU
  {k: 'AT', bs: 'Austrija', de: 'Österreich', ne: 'Austria', g: [
    ['Beč', 'Wien', 48.21, 16.37], ['Graz', '', 47.07, 15.44], ['Linz', '', 48.31, 14.29], ['Salzburg', '', 47.80, 13.04], ['Innsbruck', '', 47.27, 11.39],
    ['Klagenfurt', '', 46.62, 14.31], ['Villach', '', 46.61, 13.85], ['Wels', '', 48.16, 14.03], ['St. Pölten', '', 48.20, 15.62], ['Wiener Neustadt', '', 47.81, 16.24],
    ['Steyr', '', 48.04, 14.42], ['Dornbirn', '', 47.41, 9.74], ['Bregenz', '', 47.50, 9.75], ['Leoben', '', 47.38, 15.09], ['Mistelbach', '', 48.57, 16.58],
    ['Kapfenberg', '', 47.44, 15.29], ['Feldkirch', '', 47.24, 9.60], ['Telfs', '', 47.31, 11.07]]},
  {k: 'DE', bs: 'Njemačka', de: 'Deutschland', ne: 'Germany', g: [
    ['Berlin', '', 52.52, 13.40], ['Minhen', 'München', 48.14, 11.58], ['Frankfurt', 'Frankfurt am Main', 50.11, 8.68], ['Štutgart', 'Stuttgart', 48.78, 9.18],
    ['Hamburg', '', 53.55, 9.99], ['Keln', 'Köln', 50.94, 6.96], ['Diseldorf', 'Düsseldorf', 51.23, 6.77], ['Dortmund', '', 51.51, 7.47], ['Esen', 'Essen', 51.46, 7.01],
    ['Nirnberg', 'Nürnberg', 49.45, 11.08], ['Augsburg', '', 48.37, 10.90], ['Ulm', '', 48.40, 9.99], ['Manhajm', 'Mannheim', 49.49, 8.47], ['Hanover', 'Hannover', 52.38, 9.73],
    ['Bremen', '', 53.08, 8.80], ['Lajpcig', 'Leipzig', 51.34, 12.37], ['Drezden', 'Dresden', 51.05, 13.74], ['Wiesbaden', '', 50.08, 8.24], ['Bielefeld', '', 52.02, 8.53],
    ['Duisburg', '', 51.43, 6.76], ['Regensburg', '', 49.01, 12.10], ['Ingolstadt', '', 48.77, 11.43], ['Karlsruhe', '', 49.01, 8.40], ['Rosenheim', '', 47.86, 12.12]]},
  {k: 'CH', bs: 'Švicarska', de: 'Schweiz', ne: 'Switzerland', g: [
    ['Cirih', 'Zürich', 47.38, 8.54], ['Bazel', 'Basel', 47.56, 7.59], ['Bern', '', 46.95, 7.45], ['Ženeva', 'Genf', 46.20, 6.14], ['Lozana', 'Lausanne', 46.52, 6.63],
    ['Luzern', '', 47.05, 8.31], ['St. Gallen', '', 47.42, 9.37], ['Winterthur', '', 47.50, 8.72]]},
  {k: 'LI', bs: 'Lihtenštajn', de: 'Liechtenstein', ne: '', g: [['Vaduz', '', 47.14, 9.52]]},
  {k: 'IT', bs: 'Italija', de: 'Italien', ne: 'Italy', g: [
    ['Rim', 'Rom', 41.90, 12.50], ['Milano', 'Mailand', 45.46, 9.19], ['Trst', 'Triest', 45.65, 13.78], ['Venecija', 'Venedig', 45.44, 12.33], ['Torino', 'Turin', 45.07, 7.69],
    ['Bolonja', 'Bologna', 44.49, 11.34], ['Verona', '', 45.44, 10.99], ['Brescia', '', 45.54, 10.22], ['Firenca', 'Florenz', 43.77, 11.26], ['Napulj', 'Neapel', 40.85, 14.27], ['Bari', '', 41.12, 16.87]]},
  {k: 'SK', bs: 'Slovačka', de: 'Slowakei', ne: 'Slovakia', g: [['Bratislava', 'Pressburg', 48.15, 17.11], ['Košice', 'Kaschau', 48.72, 21.26], ['Žilina', 'Sillein', 49.22, 18.74], ['Nitra', 'Neutra', 48.31, 18.09]]},
  {k: 'CZ', bs: 'Češka', de: 'Tschechien', ne: 'Czechia', g: [['Prag', '', 50.08, 14.44], ['Brno', 'Brünn', 49.20, 16.61], ['Ostrava', '', 49.82, 18.26], ['Plzeň', 'Pilsen', 49.75, 13.38]]},
  {k: 'HU', bs: 'Mađarska', de: 'Ungarn', ne: 'Hungary', g: [['Budimpešta', 'Budapest', 47.50, 19.04], ['Pečuj', 'Pécs', 46.07, 18.23], ['Segedin', 'Szeged', 46.25, 20.15], ['Đer', 'Győr', 47.69, 17.63], ['Debrecin', 'Debrecen', 47.53, 21.63]]},
  {k: 'PL', bs: 'Poljska', de: 'Polen', ne: 'Poland', g: [['Varšava', 'Warschau', 52.23, 21.01], ['Krakov', 'Krakau', 50.06, 19.94], ['Vroclav', 'Breslau', 51.11, 17.04], ['Gdanjsk', 'Danzig', 54.35, 18.65], ['Poznanj', 'Posen', 52.41, 16.93]]},
  {k: 'SE', bs: 'Švedska', de: 'Schweden', ne: 'Sweden', g: [['Štokholm', 'Stockholm', 59.33, 18.07], ['Geteborg', 'Göteborg', 57.71, 11.97], ['Malme', 'Malmö', 55.60, 13.00], ['Upsala', 'Uppsala', 59.86, 17.64], ['Jenčeping', 'Jönköping', 57.78, 14.16], ['Vesteros', 'Västerås', 59.61, 16.55]]},
  {k: 'DK', bs: 'Danska', de: 'Dänemark', ne: 'Denmark', g: [['Kopenhagen', '', 55.68, 12.57], ['Orhus', 'Aarhus', 56.16, 10.20], ['Odense', '', 55.40, 10.39], ['Olborg', 'Aalborg', 57.05, 9.92]]},
  {k: 'NL', bs: 'Holandija', de: 'Niederlande', ne: 'Netherlands', g: [['Amsterdam', '', 52.37, 4.90], ['Roterdam', 'Rotterdam', 51.92, 4.48], ['Hag', 'Den Haag', 52.07, 4.30], ['Utrecht', '', 52.09, 5.12], ['Ajndhoven', 'Eindhoven', 51.44, 5.47]]},
  {k: 'BE', bs: 'Belgija', de: 'Belgien', ne: 'Belgium', g: [['Brisel', 'Brüssel', 50.85, 4.35], ['Antverpen', 'Antwerpen', 51.22, 4.40], ['Gent', '', 51.05, 3.72], ['Lijež', 'Lüttich', 50.63, 5.57]]},
  {k: 'LU', bs: 'Luksemburg', de: 'Luxemburg', ne: 'Luxembourg', g: [['Luksemburg', 'Luxemburg', 49.61, 6.13], ['Esch-sur-Alzette', '', 49.50, 5.98]]},
  {k: 'FR', bs: 'Francuska', de: 'Frankreich', ne: 'France', g: [['Pariz', 'Paris', 48.86, 2.35], ['Lion', 'Lyon', 45.76, 4.84], ['Marselj', 'Marseille', 43.30, 5.37], ['Strazbur', 'Straßburg', 48.57, 7.75],
    ['Mulhouse', 'Mülhausen', 47.75, 7.34], ['Nica', 'Nizza', 43.70, 7.27], ['Lil', 'Lille', 50.63, 3.06], ['Tuluz', 'Toulouse', 43.60, 1.44], ['Grenobl', 'Grenoble', 45.19, 5.72]]},
  {k: 'ES', bs: 'Španija', de: 'Spanien', ne: 'Spain', g: [['Madrid', '', 40.42, -3.70], ['Barcelona', '', 41.39, 2.17], ['Valensija', 'Valencia', 39.47, -0.38], ['Sevilja', 'Sevilla', 37.39, -5.98], ['Malaga', 'Málaga', 36.72, -4.42]]},
  {k: 'PT', bs: 'Portugal', de: 'Portugal', ne: 'Portugal', g: [['Lisabon', 'Lissabon', 38.72, -9.14], ['Porto', '', 41.15, -8.61], ['Faro', '', 37.02, -7.93]]},
  {k: 'IE', bs: 'Irska', de: 'Irland', ne: 'Ireland', g: [['Dablin', 'Dublin', 53.35, -6.26], ['Kork', 'Cork', 51.90, -8.47], ['Golvej', 'Galway', 53.27, -9.05]]},
  {k: 'GR', bs: 'Grčka', de: 'Griechenland', ne: 'Greece', g: [['Atina', 'Athen', 37.98, 23.73], ['Solun', 'Thessaloniki', 40.64, 22.94], ['Patras', '', 38.25, 21.73], ['Larisa', 'Larisa', 39.64, 22.42]]},
  {k: 'BG', bs: 'Bugarska', de: 'Bulgarien', ne: 'Bulgaria', g: [['Sofija', 'Sofia', 42.70, 23.32], ['Plovdiv', '', 42.14, 24.75], ['Varna', '', 43.21, 27.91], ['Burgas', '', 42.50, 27.47]]},
  {k: 'RO', bs: 'Rumunija', de: 'Rumänien', ne: 'Romania', g: [['Bukurešt', 'Bukarest', 44.43, 26.10], ['Kluž', 'Cluj-Napoca', 46.77, 23.60], ['Temišvar', 'Timișoara', 45.75, 21.23], ['Jaši', 'Iași', 47.16, 27.59], ['Konstanca', 'Constanța', 44.18, 28.63]]},
  {k: 'FI', bs: 'Finska', de: 'Finnland', ne: 'Finland', g: [['Helsinki', '', 60.17, 24.94], ['Tampere', '', 61.50, 23.79], ['Turku', '', 60.45, 22.27], ['Oulu', '', 65.01, 25.47]]},
  {k: 'EE', bs: 'Estonija', de: 'Estland', ne: 'Estonia', g: [['Talin', 'Tallinn', 59.44, 24.75], ['Tartu', '', 58.38, 26.72]]},
  {k: 'LV', bs: 'Latvija', de: 'Lettland', ne: 'Latvia', g: [['Riga', '', 56.95, 24.11], ['Daugavpils', '', 55.87, 26.54]]},
  {k: 'LT', bs: 'Litvanija', de: 'Litauen', ne: 'Lithuania', g: [['Vilnius', '', 54.69, 25.28], ['Kaunas', '', 54.90, 23.89], ['Klaipeda', 'Klaipėda', 55.70, 21.14]]},
  {k: 'CY', bs: 'Kipar', de: 'Zypern', ne: 'Cyprus', avion: 1, g: [['Nikozija', 'Nikosia', 35.17, 33.36], ['Limasol', 'Limassol', 34.68, 33.04], ['Larnaka', 'Larnaka', 34.92, 33.62]]},
  {k: 'MT', bs: 'Malta', de: 'Malta', ne: 'Malta', avion: 1, g: [['Valeta', 'Valletta', 35.90, 14.51]]},
  // ostala Evropa
  {k: 'NO', bs: 'Norveška', de: 'Norwegen', ne: 'Norway', g: [['Oslo', '', 59.91, 10.75], ['Bergen', '', 60.39, 5.32], ['Trondhajm', 'Trondheim', 63.43, 10.40], ['Stavanger', '', 58.97, 5.73]]},
  {k: 'GB', bs: 'Velika Britanija', de: 'Großbritannien', ne: 'United Kingdom', g: [['London', '', 51.51, -0.13], ['Birmingem', 'Birmingham', 52.49, -1.89], ['Mančester', 'Manchester', 53.48, -2.24], ['Glazgov', 'Glasgow', 55.86, -4.25], ['Lids', 'Leeds', 53.80, -1.55]]},
  {k: 'IS', bs: 'Island', de: 'Island', ne: 'Iceland', avion: 1, g: [['Rejkjavik', 'Reykjavík', 64.15, -21.94]]},
  {k: 'TR', bs: 'Turska', de: 'Türkei', ne: 'Turkey', g: [['Istanbul', '', 41.01, 28.98], ['Edirne', '', 41.68, 26.56], ['Bursa', '', 40.19, 29.06], ['Ankara', '', 39.93, 32.86]]},
  {k: 'MD', bs: 'Moldavija', de: 'Moldau', ne: 'Moldova', g: [['Kišinjev', 'Chișinău', 47.01, 28.86]]},
  {k: 'UA', bs: 'Ukrajina', de: 'Ukraine', ne: 'Ukraine', g: [['Kijev', 'Kiew', 50.45, 30.52], ['Lavov', 'Lwiw', 49.84, 24.03], ['Odesa', 'Odessa', 46.48, 30.72]]},
];
console.assert(DRZAVE.every(d => d.g.every(c => c.length === 4 && Math.abs(c[2]) < 90 && Math.abs(c[3]) < 180)), 'neispravan grad');
