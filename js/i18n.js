// Jezik stranice: bosanski (izvorno) ili njemački. Prekidač BS/DE u meniju; izbor se pamti.
// Stalni tekstovi se prevode iz rječnika DE (ključ je bosanski tekst); tekstovi s podacima koriste jezikDE u kodu.
const jezikDE = (localStorage.getItem('emanet.jezik') || (/^de/i.test(navigator.language) ? 'de' : 'bs')) === 'de';
document.documentElement.lang = jezikDE ? 'de' : 'bs';

const DE = {
  // meni i zajedničko
  'Meni': 'Menü', 'Usluge': 'Leistungen', 'Prevoz': 'Überführung', 'Kako radimo': 'So arbeiten wir',
  'Posmrtnice': 'Parten', 'O nama': 'Über uns', 'Sjećanja': 'Gedenken', 'Kontakt': 'Kontakt', 'Pozovite nas': 'Rufen Sie uns an',
  'EMANET Bestattung, početak stranice': 'EMANET Bestattung, Seitenanfang', 'EMANET Bestattung, početna stranica': 'EMANET Bestattung, Startseite',
  'Servis 0–24 h:': 'Service 0–24 h:', 'Zatvori': 'Schließen', 'Uvod': 'Einleitung',
  'Bestattung EMANET, pogrebno društvo. Servis 0–24 h. Fotografije: Unsplash.': 'Bestattung EMANET. Service 0–24 h. Fotos: Unsplash.',
  'EMANET d.o.o. Sapna. ID broj 210283390003.': 'EMANET d.o.o. Sapna. ID-Nummer 210283390003.',
  'Instalirajte aplikaciju': 'App installieren', 'Prijava za osoblje': 'Anmeldung für Mitarbeiter', 'Obavijesti': 'Benachrichtigungen',

  // početna: uvod
  'EMANET d.o.o. Sapna | Pogrebne usluge i prevoz umrlih iz Austrije i EU': 'EMANET Bestattung | Islamische Bestattung und Überführung von Österreich nach Bosnien',
  'Pogrebno društvo EMANET d.o.o. Sapna: prevoz umrlih iz Austrije i EU u BiH i regiju, kompletna papirologija, gasul, ukopno mjesto, posmrtnice i dženaza. Dostupni 24 sata.':
    'Bestattung EMANET: Überführung Verstorbener aus Österreich und der EU nach Bosnien und Herzegowina und in die Region, alle Dokumente, rituelle Waschung, Grabplatz, Parten und Totengebet. Rund um die Uhr erreichbar.',
  'Pogrebno društvo EMANET, servis 0–24 h, EU i Balkan': 'Bestattung EMANET, Service 0–24 h, EU und Balkan',
  'Dostojanstven i siguran prevoz vaših umrlih (rahmetlija)': 'Würdevolle und sichere Überführung Ihrer Verstorbenen',
  'Prevoz preminulih iz Austrije i zemalja EU u Bosnu i Hercegovinu i regiju. Preuzimamo papirologiju, gasul, ukopno mjesto i dženazu, da vi možete biti uz svoje.':
    'Überführung Verstorbener aus Österreich und der EU nach Bosnien und Herzegowina und in die Region. Wir übernehmen Dokumente, rituelle Waschung, Grabplatz und Totengebet, damit Sie bei Ihren Liebsten sein können.',
  'Kontaktirajte nas, dan i noć': 'Kontaktieren Sie uns, Tag und Nacht', 'Pogledajte put prevoza': 'Überführungsweg ansehen', 'Dežurni broj, 24 sata': 'Bereitschaft, 24 Stunden',
  '„Svaka duša će smrt okusiti.“': '„Jede Seele wird den Tod kosten.“', "Kur'an, Ali Imran, 185": 'Koran, Al Imran, 185',
  'Smrt dolazi onda kada joj se najmanje nadamo. U tim trenucima porodici je najteže, a pred njom je mnogo obaveza: dokumenti, dozvole, prevoz preko granica, mjesto ukopa.':
    'Der Tod kommt, wenn wir ihn am wenigsten erwarten. In diesen Momenten ist es für die Familie am schwersten, und vieles ist zu erledigen: Dokumente, Genehmigungen, die Überführung über Grenzen, der Ort der Beerdigung.',
  'Pogrebno društvo EMANET d.o.o. Sapna stoji vam na raspolaganju da sve to preuzme na sebe, s poštovanjem prema preminulom i prema vjerskim propisima, kako biste se vi mogli posvetiti oproštaju.':
    'Die Bestattung EMANET d.o.o. Sapna übernimmt all das für Sie, mit Respekt vor dem Verstorbenen und den religiösen Vorschriften, damit Sie sich dem Abschied widmen können.',

  // usluge
  'Šta radimo za vas': 'Was wir für Sie tun', 'Jedan poziv, i od tog trenutka brinemo o svemu do posljednjeg rastanka.': 'Ein Anruf, und ab diesem Moment kümmern wir uns um alles bis zum letzten Abschied.',
  'Kompletna papirologija': 'Alle Dokumente', 'Smrtni list, dozvole za prevoz, Leichenpass i sva dokumentacija u Austriji i BiH, u najkraćem roku.': 'Sterbeurkunde, Überführungsgenehmigungen, Leichenpass und alle Unterlagen in Österreich und Bosnien, in kürzester Zeit.',
  'Prevoz umrlih': 'Überführung', 'Savremena, klimatizovana vozila namijenjena isključivo prevozu preminulih islamske vjeroispovijesti.': 'Moderne, klimatisierte Fahrzeuge, ausschließlich für die Überführung verstorbener Muslime.',
  'Gasul i opremanje': 'Rituelle Waschung und Einkleidung', 'Vjersko kupanje i opremanje u ćefine, uz poštovanje šerijatskih propisa.': 'Rituelle Totenwaschung (Ghusl) und Einkleidung in das Leichentuch (Kefen) nach islamischen Vorschriften.',
  'Ukopno mjesto': 'Grabplatz', 'Dogovor s mezarjem i džematom, obezbjeđenje ukopnog mjesta u BiH ili na islamskim mezarjima u Austriji.': 'Absprache mit Friedhof und Gemeinde, Sicherung des Grabplatzes in Bosnien oder auf islamischen Friedhöfen in Österreich.',
  'Izrada i objava posmrtnica i obavještenja za porodicu, prijatelje i džemat.': 'Gestaltung und Veröffentlichung von Parten und Mitteilungen für Familie, Freunde und Gemeinde.',
  'Dženaza-namaz': 'Totengebet (Dženaza)', 'Organizacija dženaze uz saradnju s imamima Islamske zajednice u Austriji (IGGÖ) i u BiH.': 'Organisation des Totengebets mit Imamen der Islamischen Glaubensgemeinschaft in Österreich (IGGÖ) und in Bosnien.',

  // kako brinemo
  'Priprema dokumentacije': 'Vorbereitung der Dokumente', 'Od vašeg poziva do ukopa. Svaki korak vodi naš tim, a vi ste stalno obaviješteni.': 'Von Ihrem Anruf bis zur Beerdigung. Jeden Schritt übernimmt unser Team, und Sie sind stets informiert.',
  'Papirologija': 'Dokumente', 'Ukopno mjesto i dženaza': 'Grabplatz und Totengebet',
  '1 / 4, Papirologija': '1 / 4, Dokumente', 'Kompletna dokumentacija': 'Alle Unterlagen',
  'Sve dokumente u Austriji i BiH pribavljamo mi, najčešće za 24 do 72 sata. Porodica ne mora obilaziti urede.': 'Alle Dokumente in Österreich und Bosnien besorgen wir, meist innerhalb von 24 bis 72 Stunden. Die Familie muss keine Ämter aufsuchen.',
  'Potvrda o smrti': 'Todesbestätigung', 'od ljekara ili bolnice': 'vom Arzt oder Krankenhaus', 'Izvod iz matične knjige umrlih': 'Sterbeurkunde', 'Sterbeurkunde, kod matičnog ureda': 'beim Standesamt',
  'međunarodni pasoš za prevoz umrlog': 'internationaler Pass für die Überführung', 'Dozvola za ukop': 'Bestattungsgenehmigung', 'u mjestu ukopa': 'am Ort der Beerdigung',
  '2 / 4, Gasul i opremanje': '2 / 4, Waschung und Einkleidung', 'S poštovanjem i u tišini': 'Mit Respekt und in Stille',
  'Vjersko kupanje obavljaju osobe istog spola kao preminuli, prema šerijatskim propisima i uz potpunu diskreciju.': 'Die rituelle Waschung wird von Personen gleichen Geschlechts vorgenommen, nach islamischen Vorschriften und mit voller Diskretion.',
  'Abdest i gasul': 'Waschung (Abdest und Ghusl)', 'čistom vodom, neparan broj puta': 'mit reinem Wasser, ungerade Anzahl',
  'Ćefini': 'Leichentuch (Kefen)', 'tri dijela za muškarce, pet za žene': 'drei Teile für Männer, fünf für Frauen', 'Mirisi': 'Düfte', 'kafur i misk, po sunnetu': 'Kampfer und Moschus, nach der Sunna',
  'Prisustvo porodice': 'Anwesenheit der Familie', 'uz dogovor s našim timom': 'nach Absprache mit unserem Team',
  '3 / 4, Prevoz': '3 / 4, Überführung', 'Prevoz do odredišta': 'Überführung zum Zielort',
  'Savremena, klimatizovana vozila namijenjena isključivo prevozu preminulih islamske vjeroispovijesti, direktno do mjesta ukopa.': 'Moderne, klimatisierte Fahrzeuge, ausschließlich für verstorbene Muslime, direkt bis zum Ort der Beerdigung.',
  'Preuzimanje': 'Abholung', 'iz bolnice, doma ili od pogrebnog društva': 'aus Krankenhaus, Wohnung oder von der Bestattung', 'Granični prelazi': 'Grenzübergänge',
  'dokumenti uredni, porodica ne čeka': 'Dokumente vollständig, die Familie wartet nicht', 'Cijelim putem klimatizovano': 'Die ganze Fahrt klimatisiert',
  'od Beča do krajnjeg odredišta': 'von Wien bis zum endgültigen Zielort', 'Dolazak': 'Ankunft', 'direktno do džemata i porodice': 'direkt zur Gemeinde und zur Familie',
  '4 / 4, Ukopno mjesto i dženaza': '4 / 4, Grabplatz und Totengebet', 'Posljednji rastanak': 'Der letzte Abschied',
  'Dogovaramo sve s mezarjem i džematom, u Bosni i Hercegovini ili na islamskim mezarjima u Austriji.': 'Wir stimmen alles mit Friedhof und Gemeinde ab, in Bosnien und Herzegowina oder auf islamischen Friedhöfen in Österreich.',
  'Dogovor s džematom': 'Absprache mit der Gemeinde', 'i mezarjem u mjestu ukopa': 'und dem Friedhof am Beerdigungsort', 'Priprema mjesta': 'Vorbereitung des Grabes',
  'prema željama porodice': 'nach den Wünschen der Familie', 'Termin dženaze i posmrtnica': 'Termin und Parte', 'uz imama, objava na vrijeme': 'mit dem Imam, rechtzeitig bekanntgegeben',
  'Dženaza-namaz i ukop': 'Totengebet und Beerdigung', 'porodica je samo uz svoje': 'die Familie ist nur bei ihren Liebsten',
  'Dokumenti na stolu dok ih službenica pregleda': 'Dokumente auf dem Tisch, die eine Beamtin prüft', 'Bijelo pamučno platno': 'Weißes Baumwolltuch',
  'Autoput u sumrak': 'Autobahn in der Dämmerung', "Otvoreni Kur'an s tespihom na rahli": 'Aufgeschlagener Koran mit Gebetskette auf einem Koranständer',

  // mapa
  'Odaberite odakle i kuda. Prikazat ćemo vam put i okvirno trajanje prevoza.': 'Wählen Sie Start und Ziel. Wir zeigen Ihnen den Weg und die ungefähre Dauer der Überführung.',
  'Polazište': 'Von', 'Odredište': 'Nach', 'Država polazišta': 'Land (Abfahrt)', 'Grad polazišta': 'Stadt (Abfahrt)', 'Država odredišta': 'Land (Ziel)', 'Grad odredišta': 'Stadt (Ziel)',
  'kilometara zračnom linijom': 'Kilometer Luftlinie', 'prevoz avionom, termin po dogovoru': 'Überführung per Flugzeug, Termin nach Absprache',
  'Odaberite državu i grad, odakle i kuda. Iz cijele Evrope, uključujući Balkan. Prikazat ćemo vam put i okvirno trajanje prevoza.': 'Wählen Sie Land und Stadt für Start und Ziel, aus ganz Europa einschließlich Balkan. Wir zeigen Ihnen den Weg und die ungefähre Dauer der Überführung.',
  'Globus s putem od odabranog polazišta do odredišta': 'Globus mit dem Weg vom gewählten Start zum Ziel', 'kilometara cestom, okvirno': 'Kilometer Straße, ungefähr', 'sati vožnje, okvirno': 'Stunden Fahrt, ungefähr',
  'Papirologiju za prevoz najčešće završavamo za 24 do 72 sata, zavisno od zemlje i dana u sedmici.': 'Die Dokumente für die Überführung erledigen wir meist in 24 bis 72 Stunden, je nach Land und Wochentag.',
  'Zatražite prevoz na ovoj relaciji': 'Überführung auf dieser Strecke anfragen', 'Mapa prevoza od odabranog polazišta do odredišta': 'Karte der Überführung vom gewählten Start zum Ziel',
  'Austrija': 'Österreich', 'Hrvatska': 'Kroatien', 'Srbija': 'Serbien', 'Crna Gora': 'Montenegro', 'Makedonija': 'Nordmazedonien',
  'Beč': 'Wien', 'Skoplje': 'Skopje', 'Priština': 'Pristina',

  // postupak
  'Kako teče postupak': 'So läuft es ab', 'Od vašeg poziva do ukopa, svaki korak preuzimamo mi i o svakom vas obavještavamo.': 'Von Ihrem Anruf bis zur Beerdigung übernehmen wir jeden Schritt und halten Sie über alles informiert.',
  'Vaš poziv': 'Ihr Anruf', 'Javite nam se u bilo koje doba. Kažemo vam odmah šta je potrebno.': 'Rufen Sie uns jederzeit an. Wir sagen Ihnen sofort, was nötig ist.',
  'Dokumenti': 'Dokumente', 'Pribavljamo smrtni list, dozvole i pasoš za prevoz umrlog.': 'Wir besorgen Sterbeurkunde, Genehmigungen und den Leichenpass.',
  'Pogledajte šta je potrebno': 'Was benötigt wird', 'Gasul i ćefini': 'Waschung und Leichentuch', 'Vjersko kupanje i opremanje prema propisima.': 'Rituelle Waschung und Einkleidung nach den Vorschriften.',
  'Klimatizovanim vozilom, direktno do mjesta ukopa.': 'Im klimatisierten Fahrzeug, direkt zum Ort der Beerdigung.', 'Dženaza i ukop': 'Totengebet und Beerdigung',
  'Uz imama i džemat, na mjestu koje je porodica odabrala.': 'Mit Imam und Gemeinde, an dem Ort, den die Familie gewählt hat.',

  // dokumentacija
  'Dokumentacija za prevoz umrle osobe': 'Dokumente für die Überführung',
  'Da bismo prevoz obavili što prije, potrebni su sljedeći dokumenti. Ako nešto nedostaje, javite nam se, pomoći ćemo vam oko svakog koraka.': 'Damit die Überführung so schnell wie möglich erfolgen kann, werden folgende Dokumente benötigt. Wenn etwas fehlt, melden Sie sich, wir helfen Ihnen bei jedem Schritt.',
  'Dokumenti umrle osobe': 'Dokumente der verstorbenen Person', 'Originalni pasoš umrle osobe.': 'Originalreisepass der verstorbenen Person.',
  'Međunarodni izvod iz matične knjige rođenih i vjenčanih, na osnovu kojih se izdaje međunarodni izvod iz matične knjige umrlih': 'Internationale Geburts- und Heiratsurkunde, auf deren Grundlage die internationale Sterbeurkunde ausgestellt wird',
  'Potvrda ljekara mrtvozornika o uzroku smrti': 'Bestätigung des Totenbeschauarztes über die Todesursache',
  ', međunarodna dozvola za prevoz umrle osobe iz Austrije u Bosnu i Hercegovinu.': ', die internationale Genehmigung für die Überführung von Österreich nach Bosnien und Herzegowina.',
  'Dokumenti iz BiH i od porodice': 'Dokumente aus Bosnien und von der Familie',
  'Potvrda o osiguranom grobnom mjestu, koju izdaje nadležno pogrebno društvo ili medžlis Islamske zajednice.': 'Bestätigung über den gesicherten Grabplatz, ausgestellt von der zuständigen Bestattung oder dem Medžlis der Islamischen Gemeinschaft.',
  'Potpisan zahtjev za izdavanje sprovodnice u ambasadi zemlje ukopa: Bosne i Hercegovine, Srbije, Crne Gore, Sjeverne Makedonije, Kosova i drugih.': 'Unterschriebener Antrag auf den Leichenbegleitschein bei der Botschaft des Bestattungslandes: Bosnien und Herzegowina, Serbien, Montenegro, Nordmazedonien, Kosovo und andere.',
  'Kopija pasoša bližeg člana porodice umrle osobe.': 'Kopie des Reisepasses eines nahen Angehörigen.',
  'Potpisana ili ovjerena punomoć za preuzimanje iz bolnice i prevoz umrle osobe.': 'Unterschriebene oder beglaubigte Vollmacht für die Abholung aus dem Krankenhaus und die Überführung.',
  'Dokumente možete poslati i e-mailom.': 'Die Dokumente können Sie auch per E-Mail senden.', 'Pošaljite dokumente: ishak.ahmetovic@gmail.com': 'Dokumente senden: ishak.ahmetovic@gmail.com',

  // o nama
  'Društvo za pogrebne usluge EMANET d.o.o. Sapna registrovano je u maju 2017. godine u Federaciji Bosne i Hercegovine, pri sudu u Tuzli.': 'Die Bestattung EMANET d.o.o. Sapna wurde im Mai 2017 in der Föderation Bosnien und Herzegowina beim Gericht in Tuzla eingetragen.',
  'Naš zadatak je da porodici olakšamo najteže dane: preuzimamo administraciju i svu potrebnu papirologiju, obezbjeđujemo ukopno mjesto, gasul (vjersko kupanje), posmrtnice i prevoz do mjesta ukopa, kako u Bosni i Hercegovini tako i u dijaspori, posebno u Austriji i ostalim zemljama Evropske unije.':
    'Unsere Aufgabe ist es, der Familie die schwersten Tage zu erleichtern: Wir übernehmen die Verwaltung und alle nötigen Dokumente, sichern den Grabplatz, die rituelle Waschung (Ghusl), die Parten und die Überführung zum Ort der Beerdigung, in Bosnien und Herzegowina ebenso wie in der Diaspora, besonders in Österreich und den übrigen Ländern der Europäischen Union.',
  'EMANET ima svoju ispostavu i blisku saradnju s partnerskim pogrebnim društvima (Bestattung) u Beču i drugim gradovima Austrije. Zajedno u najkraćem roku završavamo dokumentaciju za prevoz preminulih u Bosnu i Hercegovinu, Hrvatsku, Srbiju (Sandžak), Crnu Goru, Sjevernu Makedoniju i na Kosovo.':
    'EMANET hat eine eigene Niederlassung und arbeitet eng mit Partnerbestattungen in Wien und anderen Städten Österreichs zusammen. Gemeinsam erledigen wir in kürzester Zeit die Unterlagen für Überführungen nach Bosnien und Herzegowina, Kroatien, Serbien (Sandžak), Montenegro, Nordmazedonien und in den Kosovo.',
  'Prevoz obavljamo savremenim, klimatizovanim vozilima namijenjenim isključivo za tu svrhu, i to samo za preminule islamske vjeroispovijesti.': 'Die Überführung erfolgt mit modernen, klimatisierten Fahrzeugen, die ausschließlich diesem Zweck dienen, und nur für verstorbene Muslime.',
  'U saradnji s pogrebnim društvima u Austriji obavljamo i prevoz i ukop na islamskim mezarjima u Republici Austriji, uključujući dženaza-namaz uz imame Islamske zajednice u Austriji.': 'Gemeinsam mit Bestattungen in Österreich übernehmen wir auch Überführung und Beerdigung auf islamischen Friedhöfen in der Republik Österreich, einschließlich des Totengebets mit Imamen der Islamischen Glaubensgemeinschaft in Österreich.',
  'Ljudi uz vas': 'Menschen an Ihrer Seite', 'Imam i islamski duhovni savjetnik, predvodi dženaza-namaz.': 'Imam und islamischer Seelsorger, leitet das Totengebet.',
  'Govori bosanski, njemački, arapski i slovenski.': 'Spricht Bosnisch, Deutsch, Arabisch und Slowenisch.', 'Suvlasnica (Gesellschafterin), vodi pravne poslove.': 'Gesellschafterin, juristische Agenden.',
  'Partnersko pogrebno društvo u Beču.': 'Partnerbestattung in Wien.', 'Kontaktirajte nas na vrijeme, jer niko ne zna kada će doći posljednji čas ovog dunjalučkog života.': 'Kontaktieren Sie uns rechtzeitig, denn niemand weiß, wann die letzte Stunde dieses irdischen Lebens kommt.',
  'Podaci o registraciji': 'Registrierungsdaten', 'Puni naziv': 'Vollständiger Name', 'Sjedište': 'Sitz', 'Goduš bb, 75411 Sapna, Bosna i Hercegovina': 'Goduš bb, 75411 Sapna, Bosnien und Herzegowina',
  'Identifikacioni broj (UIO)': 'Identifikationsnummer (UIO)', 'Upis u Jedinstveni registar obveznika indirektnih poreza': 'Eintragung im Einheitlichen Register der indirekt Steuerpflichtigen',
  'Rješenje br. 04/1-17-1-UPJR/1-3218-1/17 od 13. 6. 2017.': 'Bescheid Nr. 04/1-17-1-UPJR/1-3218-1/17 vom 13. 6. 2017.', 'Uvjerenje': 'Bescheinigung',
  'Br. 04/1-17-1-UPJR/1-3218-2/17, Banja Luka, 15. 6. 2017.': 'Nr. 04/1-17-1-UPJR/1-3218-2/17, Banja Luka, 15. 6. 2017.', 'Vrsta registracije': 'Art der Registrierung',
  'Obavljanje vanjskotrgovinskog poslovanja': 'Ausübung von Außenhandelsgeschäften', 'Izdao': 'Ausgestellt von', 'Uprava za indirektno oporezivanje BiH': 'Behörde für indirekte Besteuerung von Bosnien und Herzegowina',
  'Preuzmite profil društva (PDF)': 'Firmenprofil herunterladen (PDF, Bosnisch)', 'Pogledajte uvjerenje': 'Bescheinigung ansehen', 'Uvjerenje Uprave za indirektno oporezivanje': 'Bescheinigung der Behörde für indirekte Besteuerung',
  'Uvjerenje UIO BiH o registraciji EMANET d.o.o. Sapna, identifikacioni broj 210283390003': 'Bescheinigung der UIO BiH über die Registrierung der EMANET d.o.o. Sapna, Identifikationsnummer 210283390003',

  // Austrija
  'Ukop u Austriji': 'Beerdigung in Österreich', 'Ako porodica želi ukop u Austriji, s partnerskim Bestattung društvima organizujemo sve na licu mjesta.': 'Wünscht die Familie eine Beerdigung in Österreich, organisieren wir mit unseren Partnerbestattungen alles vor Ort.',
  'Islamska mezarja': 'Islamische Friedhöfe', 'u Beču i drugim gradovima Austrije': 'in Wien und anderen Städten Österreichs', 'uz imame Islamske zajednice u Austriji': 'mit Imamen der Islamischen Glaubensgemeinschaft in Österreich',
  'Prevoz i ukop': 'Überführung und Beerdigung', 'u saradnji s lokalnim pogrebnim društvima': 'gemeinsam mit örtlichen Bestattungen', 'Razgovor na našem jeziku': 'Gespräch in unserer Sprache',
  ', od prvog poziva do ukopa': ', vom ersten Anruf bis zur Beerdigung', 'Partner u Beču:': 'Partner in Wien:',

  // posmrtnice (početna) i sjećanja
  'Posmrtnica za nekoliko minuta': 'Eine Parte in wenigen Minuten',
  'Zalijepite podatke koje je poslala porodica, poruku s WhatsAppa ili Vibera. Alat ih sam rasporedi u posmrtnicu, a vi je provjerite, preuzmete kao PDF ili objavite na stranici.': 'Fügen Sie die Angaben der Familie ein, etwa eine WhatsApp- oder Viber-Nachricht. Das Werkzeug ordnet sie selbst in die Parte ein; Sie prüfen sie, laden sie als PDF herunter oder veröffentlichen sie.',
  'Napravite posmrtnicu': 'Parte erstellen',
  '„SVI SMO ALLAHOVI I SVI SE NJEMU VRAĆAMO“': '„WIR GEHÖREN ALLAH, UND ZU IHM KEHREN WIR ZURÜCK“',
  'Rahmetullahi alejhi rahmeten wasiaten': 'Möge Allah ihm Seine weite Barmherzigkeit schenken',
  'Tužnim srcem javljamo džematlijama, svim prijateljima i poznanicima da je naš dragi': 'Mit traurigem Herzen teilen wir der Gemeinde, allen Freunden und Bekannten mit, dass unser lieber',
  'HODŽIĆ (MEHMEDA) HASAN': 'HASAN HODŽIĆ',
  'dana 3. 12. 2026. godine, u svojoj 75. godini života, u Beču preselio je na ahiret.': 'am 3. 12. 2026, im 75. Lebensjahr, in Wien verstorben ist.',
  'Dženaza će se obaviti u subotu, 5. 12. 2026. godine u 13:30 sati na mezarju Goduš u Sapni.': 'Die Beerdigung findet am Samstag, 5. 12. 2026 um 13:30 Uhr auf dem Friedhof Goduš in Sapna statt.',
  'Ožalošćeni:': 'In Trauer:', 'supruga Fatima, sinovi Emir i Adnan, kćerka Amra, braća, sestre i ostala rodbina.': 'Ehefrau Fatima, Söhne Emir und Adnan, Tochter Amra, Geschwister und alle Angehörigen.',
  'Kontakt telefon za dženaze u Austriji: +43 650 531 25 58': 'Kontakt für Beerdigungen in Österreich: +43 650 531 25 58',
  'Primjer posmrtnice, otvorite alat za izradu': 'Beispiel einer Parte, Werkzeug zur Erstellung öffnen',
  'Sjećanja na naše rahmetlije': 'Gedenken an unsere Verstorbenen',
  'Ko su bili, po čemu ih pamtimo. Otvorite sjećanje i uputite dovu. Neka Allah dž.š. svima njima podari lijepi džennet.': 'Wer sie waren und wofür wir uns an sie erinnern. Öffnen Sie das Gedenken und sprechen Sie ein Bittgebet. Möge Allah ihnen allen das schöne Paradies schenken.',
  'Sve posmrtnice': 'Alle Parten', 'Sjećanje i dova': 'Gedenken und Bittgebet',
  'Allahu pripadamo i Njemu se vraćamo.': 'Wir gehören Allah, und zu Ihm kehren wir zurück.',
  "Kur'an, El-Bekare, 156. Neka Allah dž.š. podari lijepu strpljivost svima koji su izgubili voljenu osobu.": 'Koran, Al-Baqara, 156. Möge Allah allen, die einen geliebten Menschen verloren haben, schöne Geduld schenken.',

  // kontakt
  'Tu smo kada nas trebate': 'Wir sind da, wenn Sie uns brauchen', 'Javite nam se u bilo koje doba dana i noći. Razgovaramo bosanskim, njemačkim i drugim jezicima regije.': 'Melden Sie sich zu jeder Tages- und Nachtzeit. Wir sprechen Bosnisch, Deutsch und weitere Sprachen der Region.',
  'Austrija i EU, 0–24 h (WhatsApp, Viber)': 'Österreich und EU, 0–24 h (WhatsApp, Viber)', 'Bosna i Hercegovina, 0–24 h': 'Bosnien und Herzegowina, 0–24 h', 'E-mail': 'E-Mail',
  'Goduš bb, 75411 Sapna': 'Goduš bb, 75411 Sapna, Bosnien', 'Pišite nam na WhatsApp': 'Schreiben Sie uns auf WhatsApp',
  'Pošaljite ime preminulog, mjesto gdje se nalazi i mjesto ukopa. Javit ćemo vam se odmah s narednim koracima.': 'Senden Sie den Namen des Verstorbenen, wo er sich befindet und den Ort der Beerdigung. Wir melden uns sofort mit den nächsten Schritten.',
  'Ili na Viber:': 'Oder auf Viber:', 'Otvorite WhatsApp': 'WhatsApp öffnen',
  'Ili ostavite broj, mi vas zovemo': 'Oder hinterlassen Sie Ihre Nummer, wir rufen Sie an', 'Vaše ime': 'Ihr Name', 'Telefon': 'Telefon',
  'Gdje se nalazi rahmetlija': 'Wo sich der Verstorbene befindet', 'Mjesto ukopa': 'Ort der Beerdigung', 'Poruka (nije obavezno)': 'Nachricht (optional)',
  'Pošaljite upit': 'Anfrage senden', 'Upišite ime i broj telefona da vas možemo nazvati.': 'Bitte geben Sie Ihren Namen und Ihre Telefonnummer an, damit wir Sie anrufen können.',
  'Poslali ste više upita. Nazovite nas na +43 650 531 25 58.': 'Sie haben bereits mehrere Anfragen gesendet. Rufen Sie uns an: +43 650 531 25 58.',
  'Upit trenutno nije poslan. Nazovite nas na +43 650 531 25 58.': 'Die Anfrage konnte nicht gesendet werden. Rufen Sie uns an: +43 650 531 25 58.', 'Šaljem…': 'Wird gesendet…',
  'Hvala. Upit je stigao dežurnom, zovemo vas što prije.': 'Danke. Die Anfrage ist beim Bereitschaftsdienst angekommen, wir rufen Sie so bald wie möglich an.',

  // alat za posmrtnice
  'Izrada posmrtnice | EMANET pogrebno društvo': 'Parte erstellen | EMANET Bestattung', 'Otvorite posmrtnicu': 'Parte öffnen', 'Nije pronađeno.': 'Nicht gefunden.',
  'Objavljene posmrtnice i sjećanja na naše rahmetlije: datum i mjesto dženaze, riječ o životu i dova.': 'Veröffentlichte Parten und Gedenkseiten: Datum und Ort der Beerdigung, Worte über das Leben und Bittgebet.',
  'Posmrtnice | EMANET pogrebno društvo': 'Parten | EMANET Bestattung',
  'Izrada posmrtnica: zalijepite podatke, alat ih sam rasporedi u posmrtnicu. Preuzimanje kao PDF i objava na stranici.': 'Parten erstellen: Angaben einfügen, das Werkzeug ordnet sie in die Parte ein. Download als PDF und Veröffentlichung auf der Seite.',
  'Izrada posmrtnice': 'Parte erstellen', 'Zalijepite podatke koje je poslala porodica. Alat ih sam rasporedi u posmrtnicu, a vi provjerite, preuzmete PDF ili objavite na stranici.': 'Fügen Sie die Angaben der Familie ein. Das Werkzeug ordnet sie in die Parte ein; Sie prüfen, laden das PDF herunter oder veröffentlichen.',
  '1. Zalijepite podatke': '1. Angaben einfügen', 'Bilo kakav tekst: poruka s WhatsAppa, Vibera, e-mail ili bilješka s telefona.': 'Beliebiger Text: Nachricht aus WhatsApp, Viber, E-Mail oder eine Notiz vom Handy.',
  'Popuni automatski': 'Automatisch ausfüllen', 'Ubaci primjer': 'Beispiel einfügen', '2. Provjerite podatke': '2. Angaben prüfen', 'Svako polje možete ispraviti. Posmrtnica se mijenja dok kucate.': 'Jedes Feld kann korrigiert werden. Die Parte ändert sich beim Tippen.',
  'Spol': 'Geschlecht', 'Muško': 'Männlich', 'Žensko': 'Weiblich', 'Titula (nije obavezno)': 'Titel (optional)', 'Ime': 'Vorname', 'Prezime': 'Nachname',
  'Ime oca, kako ide u zagradu': 'Name des Vaters (in Klammern)', 'Godina rođenja': 'Geburtsjahr', 'Datum smrti': 'Sterbedatum', 'Preselio u (mjesto)': 'Verstorben in (Ort)',
  'U kojoj godini života': 'Im wievielten Lebensjahr', 'Datum dženaze': 'Datum der Beerdigung', 'Vrijeme dženaze': 'Uhrzeit der Beerdigung', 'Mezarje': 'Friedhof',
  'Dženaza u (mjesto)': 'Beerdigung in (Ort)', 'Dodatna obavijest (nije obavezno)': 'Zusätzliche Mitteilung (optional)', 'Ožalošćeni': 'Die Trauernden', 'Fotografija (nije obavezno)': 'Foto (optional)',
  '3. Riječ o rahmetliji': '3. Worte über den Verstorbenen', 'Ovo ne ide na posmrtnicu. Objavljuje se na stranici sjećanja, uz dovu, da ljudi znaju kakav je insan bio. Nije obavezno.': 'Dies erscheint nicht auf der Parte, sondern auf der Gedenkseite mit dem Bittgebet, damit die Menschen wissen, was für ein Mensch er war. Optional.',
  'Po čemu ga pamtite': 'Wofür Sie ihn in Erinnerung behalten', 'Poznat po dobru': 'Bekannt für seine Güte', 'Udjeljivao sadaku': 'Gab gerne Almosen', 'Vakif': 'Stifter (Vakif)', 'Hadžija': 'Pilger (Hadschi)',
  'Redovan u džamiji': 'Regelmäßig in der Moschee', 'Brižan roditelj': 'Fürsorglicher Elternteil', 'Dobar komšija': 'Guter Nachbar', 'Vrijedan radnik': 'Fleißiger Arbeiter', 'Živio u dijaspori': 'Lebte in der Diaspora',
  'Predloži tekst': 'Text vorschlagen', 'Vaš tekst (možete ga slobodno mijenjati)': 'Ihr Text (frei veränderbar)', 'Zeleni okvir': 'Grüner Rahmen', 'Crni okvir': 'Schwarzer Rahmen',
  'Pregled posmrtnice': 'Vorschau der Parte', 'Izgled posmrtnice': 'Aussehen der Parte',
  'Pogrebno društvo EMANET, servis 0–24 h': 'Bestattung EMANET, Service 0–24 h',
  'Šifra za objavu (samo osoblje EMANET-a)': 'Passwort zum Veröffentlichen (nur EMANET-Personal)', 'Preuzmite PDF': 'PDF herunterladen', 'Objavite na stranici': 'Auf der Seite veröffentlichen', 'Nova posmrtnica': 'Neue Parte',
  'Objavljene posmrtnice': 'Veröffentlichte Parten', 'Otvorite sjećanje, pročitajte kakav je insan bio i uputite dovu. Neka Allah dž.š. svima njima podari lijepi džennet.': 'Öffnen Sie das Gedenken, lesen Sie, was für ein Mensch er war, und sprechen Sie ein Bittgebet. Möge Allah ihnen allen das schöne Paradies schenken.',
  'Još nema objavljenih posmrtnica. Napravite prvu iznad i kliknite „Objavite na stranici“.': 'Noch keine veröffentlichten Parten. Erstellen Sie oben die erste und klicken Sie auf „Auf der Seite veröffentlichen“.',
  'Uredi': 'Bearbeiten', 'Ukloni': 'Entfernen', 'Diktirajte glasom': 'Per Sprache diktieren', 'Zaustavite diktiranje': 'Diktat beenden',
  'Dozvolite mikrofon za ovu stranicu u postavkama preglednika.': 'Erlauben Sie das Mikrofon für diese Seite in den Browser-Einstellungen.',
  'Nisam ništa čuo. Kliknite ponovo i govorite.': 'Es wurde nichts gehört. Klicken Sie erneut und sprechen Sie.', 'Diktiranje je prekinuto. Pokušajte ponovo.': 'Das Diktat wurde unterbrochen. Bitte erneut versuchen.',
  'Slušam. Recite npr.: ime i prezime, ime oca, rođen, umro, gdje i kada je dženaza, mezarje. Kliknite „Zaustavite diktiranje“ kad završite.': 'Ich höre zu. Sagen Sie z. B. Vor- und Nachname, Name des Vaters, geboren, gestorben, wann und wo die Beerdigung ist, Friedhof. Klicken Sie auf „Diktat beenden“, wenn Sie fertig sind.', 'Sačuvajte izmjene': 'Änderungen speichern', 'Odustanite od izmjena': 'Änderungen verwerfen',
  'Ispravljate objavljenu posmrtnicu:': 'Sie bearbeiten die veröffentlichte Parte:', 'Spremam izmjene...': 'Änderungen werden gespeichert...',
  'Izmjene su sačuvane. Posjetioci sada vide ispravljenu posmrtnicu i stranicu sjećanja.': 'Änderungen gespeichert. Besucher sehen jetzt die korrigierte Parte und Gedenkseite.',
  'npr. Preselio je naš otac Hasan Hodžić, sin Mehmeda, rođen 1951. Umro 3.12.2026. u Beču. Dženaza u subotu 5.12.2026. u 13:30 na mezarju Goduš u Sapni. Ožalošćeni: supruga Fatima, sinovi Emir i Adnan, kćerka Amra...': 'z. B. Verstorben ist unser Vater Hasan Hodžić, Sohn von Mehmed, geboren 1951. Gestorben am 3.12.2026 in Wien. Beerdigung am Samstag, 5.12.2026 um 13:30 auf dem Friedhof Goduš in Sapna ... (Text auf Bosnisch oder Deutsch)',
  'Dženaza-namaz klanjat će se u Beču, u džamiji...': 'Das Totengebet wird in Wien in der Moschee ... verrichtet', 'Supruga Fatima, sinovi Emir i Adnan...': 'Ehefrau Fatima, Söhne Emir und Adnan ...',
  'npr. Rahmetli Hasan bio je poznat po dobru u cijeloj Sapni. Kao vakif je uvakufio zemljište za mekteb, a sadaku je dijelio tiho, da niko ne zna...': 'z. B. Der verstorbene Hasan war in ganz Sapna für seine Güte bekannt. Als Stifter vermachte er ein Grundstück für die Koranschule ...',

  // poruke alata
  'Čitam podatke...': 'Angaben werden gelesen ...', 'Prvo zalijepite tekst s podacima.': 'Bitte zuerst den Text mit den Angaben einfügen.',
  'Popunjeno pomoću AI. ': 'Mit KI ausgefüllt. ', 'Popunjeno automatski. ': 'Automatisch ausgefüllt. ',
  'Dopunite prazna polja i provjerite ostala.': 'Ergänzen Sie leere Felder und prüfen Sie die übrigen.', 'Provjerite podatke prije objave.': 'Prüfen Sie die Angaben vor der Veröffentlichung.',
  'Upišite ime i prezime prije preuzimanja.': 'Bitte vor dem Download Vor- und Nachnamen eingeben.', 'Alat za PDF se još učitava, pokušajte ponovo za trenutak.': 'Das PDF-Werkzeug lädt noch, bitte gleich nochmals versuchen.',
  'PDF je preuzet.': 'PDF wurde heruntergeladen.', 'PDF nije napravljen. Osvježite stranicu i pokušajte ponovo.': 'PDF wurde nicht erstellt. Bitte Seite neu laden und erneut versuchen.',
  'Za objavu su potrebni ime, prezime i datum dženaze.': 'Für die Veröffentlichung sind Vorname, Nachname und Datum der Beerdigung nötig.',
  'Upišite šifru za objavu (dobija je osoblje EMANET-a).': 'Bitte das Passwort zum Veröffentlichen eingeben (erhält das EMANET-Personal).',
  'Upišite šifru za objavu, pa kliknite Ukloni ponovo.': 'Passwort eingeben und erneut auf Entfernen klicken.', 'Objavljujem...': 'Wird veröffentlicht ...',
  'Objavljeno. Posmrtnicu i stranicu sjećanja sada vide svi posjetioci.': 'Veröffentlicht. Parte und Gedenkseite sind jetzt für alle sichtbar.', 'Posmrtnica je uklonjena.': 'Die Parte wurde entfernt.',
  'Objava trenutno ne radi. Pokušajte ponovo.': 'Veröffentlichen ist gerade nicht möglich. Bitte erneut versuchen.',
  'Ukloniti ovu posmrtnicu i njenu stranicu sjećanja sa stranice za sve posjetioce?': 'Diese Parte und ihre Gedenkseite für alle entfernen?',
  'Zamijeniti postojeći tekst prijedlogom?': 'Den vorhandenen Text durch den Vorschlag ersetzen?', 'Započeti novu posmrtnicu? Neobjavljene izmjene će se izgubiti.': 'Neue Parte beginnen? Nicht veröffentlichte Änderungen gehen verloren.',
  'Pogrešna šifra za objavu.': 'Falsches Passwort.', 'Provjerite podatke: ime, prezime i datum dženaze su obavezni, a tekstovi ne smiju biti predugi.': 'Bitte Angaben prüfen: Vorname, Nachname und Datum der Beerdigung sind Pflicht, Texte dürfen nicht zu lang sein.',
  'Fotografija je prevelika.': 'Das Foto ist zu groß.', 'Baza trenutno ne odgovara. Pokušajte ponovo.': 'Die Datenbank antwortet gerade nicht. Bitte erneut versuchen.',

  // sjećanje
  'Sjećanje | EMANET pogrebno društvo': 'Gedenken | EMANET Bestattung', 'Sjećanje na rahmetliju: riječ o njegovom životu i dova.': 'Gedenken an den Verstorbenen: Worte über sein Leben und ein Bittgebet.',
  'Sjećanje nije pronađeno': 'Gedenkseite nicht gefunden', 'Možda je uklonjeno ili link nije potpun. Pogledajte sve posmrtnice.': 'Vielleicht wurde sie entfernt oder der Link ist unvollständig. Sehen Sie alle Parten.',
  'Podijelite sjećanje': 'Gedenken teilen', 'Link je kopiran': 'Link kopiert',

  // aplikacija
  'Instalirajte aplikaciju EMANET': 'EMANET-App installieren', 'Dežurni broj, prevoz i posmrtnice uvijek pri ruci, direktno s početnog ekrana telefona.': 'Bereitschaftsnummer, Überführung und Parten immer griffbereit, direkt vom Startbildschirm.',
  'Instaliraj': 'Installieren', 'Ne sada': 'Nicht jetzt', 'Dodajte EMANET na početni ekran': 'EMANET zum Home-Bildschirm hinzufügen',
  'U Safariju dodirnite dugme Podijeli (kvadrat sa strelicom), zatim „Dodaj na početni ekran“.': 'Tippen Sie in Safari auf Teilen (Quadrat mit Pfeil), dann auf „Zum Home-Bildschirm“.',
  'Instalacija aplikacije': 'App installieren', 'Otvorite meni preglednika (tri tačke) i izaberite „Instaliraj aplikaciju“ ili „Dodaj na početni ekran“.': 'Öffnen Sie das Browsermenü (drei Punkte) und wählen Sie „App installieren“ oder „Zum Startbildschirm hinzufügen“.',
  'Ovaj preglednik ne podržava obavijesti.': 'Dieser Browser unterstützt keine Benachrichtigungen.', 'Obavijesti su uključene': 'Benachrichtigungen sind aktiviert',
  'Javit ćemo vam kad bude važnih vijesti.': 'Wir melden uns bei wichtigen Neuigkeiten.', 'Obavijesti su blokirane': 'Benachrichtigungen sind blockiert',
  'Uključite ih u postavkama preglednika za ovu stranicu.': 'Aktivieren Sie sie in den Browsereinstellungen für diese Seite.', 'Uključite obavijesti': 'Benachrichtigungen aktivieren',
  'Primajte obavijesti o novim posmrtnicama i dženazama, kao u pravoj aplikaciji.': 'Erhalten Sie Benachrichtigungen über neue Parten und Beerdigungen, wie in einer richtigen App.', 'Uključi': 'Aktivieren',
  'Javit ćemo vam kad bude objavljena nova posmrtnica.': 'Wir benachrichtigen Sie, wenn eine neue Parte veröffentlicht wird.', 'Hvala. EMANET će vas obavijestiti o važnim vijestima.': 'Danke. EMANET informiert Sie über wichtige Neuigkeiten.',
};

const t = s => jezikDE && DE[s] != null ? DE[s] : s;
// Mjesta u lokativu (kako se upisuju za bosansku posmrtnicu) za njemački tekst.
const MJESTA_DE = {'Beču': 'Wien', 'Grazu': 'Graz', 'Linzu': 'Linz', 'Salzburgu': 'Salzburg', 'Innsbrucku': 'Innsbruck', 'Sapni': 'Sapna', 'Tuzli': 'Tuzla', 'Sarajevu': 'Sarajevo', 'Zenici': 'Zenica', 'Mostaru': 'Mostar', 'Bihaću': 'Bihać', 'Zvorniku': 'Zvornik', 'Kalesiji': 'Kalesija', 'Srebrenici': 'Srebrenica', 'Novom Pazaru': 'Novi Pazar', 'Zagrebu': 'Zagreb', 'Njemačkoj': 'Deutschland', 'Austriji': 'Österreich', 'Pruscu': 'Prusac', 'Donjem Vakufu': 'Donji Vakuf', 'Travniku': 'Travnik', 'Bugojnu': 'Bugojno', 'Kladnju': 'Kladanj', 'Živinicama': 'Živinice', 'Gračanici': 'Gračanica', 'Lukavcu': 'Lukavac', 'Brčkom': 'Brčko', 'Bijeljini': 'Bijeljina', 'Visokom': 'Visoko', 'Kaknju': 'Kakanj', 'Cazinu': 'Cazin', 'Velikoj Kladuši': 'Velika Kladuša', 'Sandžaku': 'Sandžak', 'Švicarskoj': 'Schweiz'};
const mjestoDE = m => MJESTA_DE[m] || m;
const MJESECI_DE = ['Jänner','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const DANI_DE = ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];

(() => {
  // prekidač u meniju (na svim stranicama)
  const css = document.createElement('style');
  css.textContent = `.jezik-prekidac{display:flex;border:1px solid rgba(194,162,103,.4);border-radius:999px;overflow:hidden;margin-left:auto;margin-right:.8rem;flex:none}
@media (max-width:400px){.jezik-prekidac{margin-left:.5rem;margin-right:.5rem}.jezik-prekidac button{min-width:34px;padding:.5rem .5rem}}
.jezik-prekidac button{background:none;border:0;color:var(--magla,#9fb2ab);font:600 .78rem/1 "Hanken Grotesk",system-ui,sans-serif;letter-spacing:.06em;padding:.5rem .7rem;cursor:pointer;min-width:40px;min-height:34px}
.jezik-prekidac button[aria-pressed="true"]{background:#c2a267;color:#0b1d1a}
@media (min-width:1201px){.jezik-prekidac{order:3;margin-left:1.4rem;margin-right:0}.nav .wrap > .btn{order:4;margin-left:1rem}}`;
  document.head.appendChild(css);

  function prevedi(root) {
    if (!jezikDE) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const k = n.nodeValue.replace(/\s+/g, ' ').trim();
      if (k && DE[k] != null) n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), DE[k]);
    }
    if (root.querySelectorAll) [root, ...root.querySelectorAll('[placeholder],[aria-label],[alt],[title]')].forEach(e => {
      if (!e.getAttribute) return;
      for (const a of ['placeholder', 'aria-label', 'alt', 'title']) { const v = e.getAttribute(a); if (v && DE[v.trim()] != null) e.setAttribute(a, DE[v.trim()]); }
    });
  }

  function start() {
    const wrap = document.querySelector('.nav .wrap');
    if (wrap) {
      const l = document.createElement('div');
      l.className = 'jezik-prekidac'; l.setAttribute('role', 'group'); l.setAttribute('aria-label', jezikDE ? 'Sprache' : 'Jezik');
      l.innerHTML = `<button type="button" lang="bs" aria-pressed="${!jezikDE}">BS</button><button type="button" lang="de" aria-pressed="${jezikDE}">DE</button>`;
      l.onclick = e => { const j = e.target.getAttribute('lang'); if (!j || (j === 'de') === jezikDE) return; localStorage.setItem('emanet.jezik', j); location.reload(); };
      wrap.insertBefore(l, document.getElementById('menuBtn'));
    }
    if (!jezikDE) return;
    document.title = t(document.title);
    const md = document.querySelector('meta[name=description]'); if (md) md.content = t(md.content);
    prevedi(document.body);
    // tekstovi koje skripte dodaju kasnije (statusi, liste, pop-up)
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') { const k = m.target.nodeValue.trim(); if (DE[k] != null) m.target.nodeValue = DE[k]; }
      else m.addedNodes.forEach(x => x.nodeType === 3 ? (DE[x.nodeValue.trim()] != null && (x.nodeValue = DE[x.nodeValue.trim()])) : x.nodeType === 1 && prevedi(x));
    })).observe(document.body, {childList: true, subtree: true, characterData: true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
