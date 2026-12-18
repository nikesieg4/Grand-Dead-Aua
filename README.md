# Grand Dead Aua

Ein kleines 3D-Open-World-Spiel, das komplett in einer einzigen HTML-Datei steckt.
Zu Fuß oder mit dem Auto durch eine Küstenstadt mit Park, Strand, Dorf, Bergen und
Militärbasis — mit Minikarte, Läden, Fahndungsstufen, Polizei und Cheatcodes.

**▶ Spielen: https://nikesieg4.github.io/Grand-Dead-Aua/**

Läuft direkt im Browser, auch auf dem Handy. Keine Installation, kein Build.

## Steuerung

| Taste | Wirkung |
|---|---|
| Maus ziehen **oder Q / E** | umdrehen |
| WASD / Pfeile | bewegen |
| Shift | rennen (im Jet: sinken) |
| Leertaste | springen · bremsen · driften · im Jet steigen · **bei der Festnahme viermal drücken und losreißen** |
| **R** oder Enter | ein- / aussteigen |
| F / Klick | angreifen, schießen |
| **rechte Maustaste** halten oder **V** | zielen |
| **Tab** halten | Waffenrad (Zeitlupe) |
| **H** | nachladen |
| **G** | an der Ladentür hinein, drinnen an der Theke kaufen oder an der Tür hinaus (Tanke und Lackiererei im Ring) |
| I | Inventar |
| 1–6 | Waffe wählen |
| T | Handy mit den Cheatcodes |
| **M** | Ton an / aus (auch über das Lautsprechersymbol) |

Auf Mobilgeräten erscheint unten links ein Tastenfeld mit Drehtasten (↺ ↻),
Renntaste (⇧) und in der untersten Reihe ◎ (zielen), H (nachladen) und ☰
(Waffenrad); ziehen auf dem Bild dreht die Kamera ebenfalls.

## Dächer

Häuser, Hochhäuser, Zäune und Hallen haben Kollisionskörper mit Höhe: Man landet
oben drauf, läuft dort herum und springt wieder runter. Mit dem Cheat `MOND`
reicht ein Sprung bis auf ein Dorfhaus (7 m) oder ein Ladendach (9 m); mit
`FLUMMI` plus `MOND` hüpft auch das Auto hinauf, und der Düsenjet lässt sich auf
jedem Hochhaus abstellen. Berge bleiben massiv.

Wer stirbt, sieht kurz einen **WASTED**-Bildschirm und startet wenige Sekunden
später in der Nähe des Todesorts neu — für 100 € Behandlungskosten.

## Inhalt

- **36 Läden** in 12 Sorten: Waffen, Tanke, Klamotten, Lackiererei, Casino,
  Muckibude, Krankenhaus, Autohaus, Supermarkt, Imbiss, Polizeiwache, Pizza-Jobs
- **12 Fahrzeugtypen** plus Panzer, Düsenjet, Geländewagen und Armeelaster,
  dazu der Supersportwagen **Cuneo V12** im Autohaus
- **5 Fahndungsstufen**: Streife → Einsatz-SUV → Sheriff → SWAT-Trupp,
  mit PIT-Manövern, Sichtlinien und Verhaftung
- **12 Goldbrezeln** als Sammelobjekte
- **13 Cheatcodes** — im Handy (T) eintippen oder antippen

## Technik

Beim direkten Öffnen läuft einmal pro Tab das Maiskolbisoft-Intro
(`intro.js` vom Maiskolbisoft-Worker, erstes Skript im `<head>`). Es entfällt
bei „Bewegung reduzieren", wenn der Browser Autoplay blockiert oder wenn das
Spiel auf der Maiskolbisoft-Seite eingebettet läuft.

Eine Datei, ~150 KB, einzige Abhängigkeit ist three.js r128 vom CDN.
Dazu drei Polizeimodelle als glTF-Binärdateien in `modelle/` (zusammen 4,9 MB),
die erst nach dem Start nachgeladen werden.
Die gesamte Welt wird beim Start prozedural erzeugt: Gebäudefassaden sind
Canvas-Texturen, Figuren laufen über inverse Kinematik.

Optimiert auf ~370 Draw-Calls: statische Welt wird nach Material und Region
verschmolzen, Karosserien einmal pro Fahrzeugtyp gebacken, Hindernisse liegen in
einem Raster-Index, die Minikarte wird vorgerendert, und die Renderauflösung
passt sich der Bildrate an.

## Zielen und Waffenrad

Rechte Maustaste halten oder `V` drücken schaltet den Zielmodus ein: Die Kamera
geht über die rechte Schulter, das Blickfeld wird enger, und in der Bildmitte
steht ein Fadenkreuz, das die aktuelle Streuung zeigt — im Stehen eng, beim
Rennen weit offen. Getroffen wird per Strahl aus der Bildmitte, Wände blocken
ihn. Wer leicht höher zielt, landet einen Kopftreffer: doppelter Schaden und
eine rote Marke. Ohne Zielmodus bleibt der Hüftschuss mit deutlich mehr
Streuung.

`Tab` halten öffnet das Waffenrad. Das Spiel läuft dabei in Zeitlupe, die
Auswahl folgt der Mausrichtung, dem Mausrad oder den Zifferntasten; Loslassen
übernimmt die Waffe. Nicht gekaufte Waffen stehen ausgegraut im Rad, damit man
sieht, was es im Waffenladen noch gibt.

Am Handy übernehmen das die Knöpfe `◎` und `☰` in der untersten Reihe.

## Wetter

Sechs Lagen — klar, bewölkt, Regen, Gewitter, Nebel, Schnee — wechseln von
selbst und gehen über etwa 30 Sekunden ineinander über. Ein Symbol neben der
Minikarte zeigt die aktuelle Lage. Mit den Codes `REGEN`, `SCHNEE`, `STURM`
und `SONNE` im Handy lässt sich nachhelfen.

Das Wetter ist nicht nur Kulisse:

- **Nasse Straßen** spiegeln und machen rutschig. Der Bremsweg wächst gemessen
  von 28 auf 55 Meter, also um 97 %; das Heck bricht früher aus und die
  Bremsspuren setzen eher ein. Die Nässe trocknet über Minuten ab, nicht über
  Sekunden.
- **Der Jet fliegt schlechter.** Bei Sturm braucht er 56 statt 30 km/h Fahrt
  für Auftrieb, Böen werfen ihn um bis zu 43° auf die Seite und bis zu 36 m/s
  nach oben, dazu Abdrift quer zum Kurs. Wer zu hart aufsetzt, verliert Leben.
- **Die Polizei sieht schlechter**: im Nebel noch 18 statt 40 Meter weit.
- **Passanten** laufen im Regen schneller.
- **Gewitter** blitzt, der Donner folgt versetzt und lässt das Bild zittern.
- **Schnee** legt sich hell über Wiesen und Fahrbahn.

Regen sind kurze Striche in Fallrichtung, Schnee taumelnde Flocken; beide
wandern mit der Kamera mit und kosten gemessen rund 5 % Bildrate.

## Polizei

Die Fahndung läuft in **sechs Stufen**, von der einzelnen Streife bis zur
großangelegten Fahndung. Rechts unter der Lebensleiste läuft der **Polizeifunk**
mit; `I` öffnet das **Einsatzprotokoll** mit Lage, Zahl der Einsatzkräfte und den
letzten acht Meldungen. Der Code `FAHNDUNG` setzt die Fahndung sofort auf Stufe 6.

**Einheiten** (die Zentrale wählt sie je nach Stufe aus):

| Einheit | Verhalten |
| --- | --- |
| Streife (DAPD, SUV, Geländewagen, Sheriff) | eigene 3D-Modelle, fährt heran, Besatzung steigt aus und der Wagen bleibt stehen, PIT-Manöver |
| Krad | schnell und schmal, schießt aus der Fahrt |
| Autobahnstreife | sehr schnell, setzt sich vor das Fluchtfahrzeug und bremst es aus |
| Zivilfahnder | ziviler Wagen, hält 26 Meter Abstand und beschattet; gibt sich bei Stufe 5, bei 13 Metern oder im Suchraster zu erkennen |
| SWAT Rammbock | fünf Mann, fächern aus, Schild vorneweg |
| Hundestaffel | Streifenwagen mit Diensthund, der die letzte bekannte Position absucht und zubeißt |
| Luftaufklärung | Hubschrauber, kreist in 30 Metern Höhe, Suchscheinwerfer bei Nacht und im Suchraster, ab Stufe 5 Schütze an Bord |

**Ablauf einer Jagd** — nicht einfach „mehr Autos“, sondern vier Phasen:

1. **Entdeckung.** Eine Straftat wird gemeldet; sieht sie niemand von der
   Polizei, melden **Zeugen** sie nach ein paar Sekunden trotzdem.
2. **Verfolgung.** Die Zentrale schickt gestaffelt Verstärkung, ab Stufe 3
   stehen **Straßensperren** quer auf der Strecke, ab Stufe 4 kommt der
   Hubschrauber.
3. **Suchraster.** Vier Sekunden ohne Sichtkontakt, und die Polizei sucht um
   die letzte bekannte Position herum; der Kreis wächst auf der Karte sichtbar
   mit. Nur in dieser Phase sinkt die Fahndung — je Stufe 14 bis 42 Sekunden.
4. **Ende.** Bei null Sternen meldet die Zentrale Einsatzende, die Einheiten
   schalten das Blaulicht aus und fahren zurück auf Streife.

Dazu Kleinigkeiten, die die Fahndung lebendig machen: **Kameras** an acht
Kreuzungen melden den Verdächtigen, die Polizei kennt das **Fluchtfahrzeug**
und sieht es weiter (Umlackieren löscht die Beschreibung), **nachts** reicht
der Blick nur noch 62 % so weit, zu Fuß im Suchraster wird man schlechter
gesehen als im gesuchten Auto, und jede Einheit hat eigene Reaktionszeit und
Schussfrequenz.

## Himmel, Wasser und Tageszeit

Der Himmel ist kein Volltonhintergrund mehr, sondern ein **Gradient-Shader** auf
einer umgedrehten Kugel: Horizont, Mittelband und Zenit werden aus drei Paletten
(Tag, Dämmerung, Nacht) gemischt, dazu Sonnenschein um die Sonne, eine
Sonnenscheibe, nachts Mond und rund 560 Sterne. Das Wetter färbt alles mit ein:
je mehr Wolken, desto grauer; ein Blitz hellt den ganzen Himmel auf.

Ein **Tag-Nacht-Zyklus** über 20 Minuten bewegt Sonnenstand, Lichtfarbe,
Helligkeit, Himmel und Nebelfarbe. Die Uhrzeit steht in der HUD-Zeile. Der Code
`NACHT` schaltet weiterhin hart um — er stellt die Uhr auf 20:39 oder 7:56.

- **Wasser mit eigenem Shader**: zwei Wellen verschieben die Fläche, vier
  Wellen formen im Fragment-Shader die Normalen, dazu Fresnel-Spiegelung der
  aktuellen Himmelsfarbe, Glitzerpfad der Sonne und eine Schaumkante am Strand,
  die mit dem Tageslicht dunkler wird. Nebel rechnet der Shader selbst.
- **Straßenlaternen bei Nacht**: zwei (Handy) bis sechs `PointLight`, die den
  nächsten Masten im 60-Meter-Raster folgen — nie alle 81.
- **Scheinwerfer** als Lichtkegel für das eigene Fahrzeug und den nächsten
  Verfolger, ein (Handy) bis zwei `SpotLight`.
- Tagsüber nimmt die Nachtbeleuchtung **nichts** weg: Laternen und Scheinwerfer
  verlassen bei Sonnenaufgang die Szene und kommen zur Dämmerung zurück.
- Die Minikarte dunkelt nachts ab, die Polizei sieht nachts 38 % kürzer.

Gemessen im Software-Renderer: 16,4 fps vorher, 14,9 fps tagsüber (−9 %) und
13,4 fps nachts mit allen Lichtern (−18 %). Auf schwachen Geräten (`LOW`) sind
Wasserraster, Sternzahl und Lichterzahl kleiner.

## Läden zum Betreten

Zehn der zwölf Ladensorten haben jetzt einen **Innenraum**. An der Fassade steht
eine leuchtende Tür statt des alten Rings; `G` davor blendet kurz schwarz und man
steht drinnen. Drinnen öffnet `G` an der Theke das bekannte Kaufmenü, `G` an der
Tür geht wieder hinaus. Tankstelle und Lackiererei bleiben Vorfahrt-Läden mit
Ring — wer fährt, muss zum Betreten erst aussteigen.

Jede Sorte hat ihre eigene Einrichtung: der Waffenladen eine Vitrine mit allen
fünf Waffenmodellen und Zielscheiben, das Autohaus zwei Fahrzeuge auf Podesten,
das Casino vier Automaten und einen Roulettetisch, die Muckibude Bank, Hantelbaum
und Laufband, dazu Imbisstische mit Dönerspieß, Kleiderständer mit Spiegel,
Supermarktregale, Krankenhausbetten, Polizeischreibtisch mit Zellengittern und
Pizzakartons beim Jobladen. In jedem Raum steht eine Verkäuferfigur hinter der
Theke.

- **Instanzen statt Welt**: Die Räume werden beim Laden einmal gebaut und liegen
  seitlich neben der Karte. Drinnen greift `cam.far = 70`, die Außenwelt fällt
  aus dem Sichtkegel.
- **Messung**: 35,1 fps und 52 Draw-Calls drinnen gegen 15,3 fps und 437
  draußen — der Innenraum ist deutlich günstiger als die offene Stadt.
- **Kollision**: Wände, Theke, Regale und Zellengitter blockieren; ein Weg von
  der Tür zur Theke ist in allen zehn Räumen geprüft.
- **Polizei wartet draußen**: Mit Sternen hineingehen hält die Fahndung an,
  Streifen, Hunde und Hubschrauber bleiben an der Tür. Beim Verlassen geht es
  weiter.
- **Minikarte** zeigt drinnen einen Grundriss mit Tür, Theke und Spielerpunkt.
- Stirbt man drinnen, spawnt man wie gewohnt draußen.

## Realismus-Pass

Alle Zahlen des Realismus-Passes stehen in **einem** Objekt `CFG` am Anfang der
Datei und lassen sich dort an einer Stelle nachjustieren.

### Fahrzeuge

- **Räder drehen sich und lenken ein.** Sie sind aus der gebackenen Karosserie
  herausgelöst und werden als **eine einzige `InstancedMesh`** für alle Fahrzeuge
  gezeichnet — ein Draw-Call statt vier pro Auto. Die Raddrehung folgt der
  Geschwindigkeit, die Vorderräder dem Lenkwinkel. Mit 46 Autos im Bild kostet
  das **379 statt 467 Draw-Calls**, also weniger als vorher.
- **Federung**: die Karosserie sitzt in einer eigenen Gruppe und nickt beim
  Beschleunigen nach hinten, taucht beim Bremsen vorne ein und rollt in Kurven
  nach außen — gemessen bis 0,09 rad Nicken bei Vollgas und 0,14 rad Rollen in
  einer schnellen Kurve.
- **Schadensmodell**: jedes Fahrzeug hat `hp`. Aufprall macht Schaden nach der
  Differenzgeschwindigkeit. Unter 50 % raucht es, unter 20 % brennt es, bei 0
  explodiert das Auto mit Flächenschaden. Der Lack dunkelt mit jedem Treffer ab,
  die Scheinwerfer gehen aus. Auch Rammen durch die Polizei geht auf die Karosserie.
- **Masse und Impulserhaltung**: die Masse folgt aus dem Hüllvolumen (Sportwagen
  1711 kg, Bus 7965 kg, Krad 342 kg, Panzer 55 t). Ein leichtes Auto, das ein
  schweres mit 20 m/s rammt, prallt zurück (−0,8 m/s) und nimmt 37 Schaden,
  während das schwere mit 5,2 m/s wegrollt und nur 9 Schaden bekommt —
  umgekehrt ist es genau andersherum.
- **Tank in Litern**: 55 l, Verbrauch nach einer Formel aus Leerlauf, Last und
  Luftwiderstand (8,2 l/100 km Grundwert, bei 138 km/h rund 21 l/100 km). Damit
  die 1,5-km-Stadt trotzdem einen spürbaren Tank hat, rechnet `kmFaktor` jeden
  gefahrenen Meter als 15. Ergebnis: rund 17 km Vollgas oder gut eine halbe
  Stunde Stadtverkehr statt der früheren 2 km.
- **Sechs Gänge und Motorbremse**: Drehzahl aus Raddrehzahl, Achse und
  Übersetzung, Hochschalten bei 6250/min mit kurzer Zugkraftunterbrechung,
  Runterschalten bei 2250/min. Schaltpunkte bei 29, 47, 69, 94 und 120 km/h; der
  Gang steht in der HUD-Zeile und bestimmt die Tonhöhe des Motors. Ohne Gas
  bremst der Motor, im kleinen Gang deutlich stärker.

### Figuren und Welt

- **Schwerkraft 9,81 m/s²** statt 28. Damit es sich nicht schlechter anfühlt,
  zieht `fallFaktor` beim Fallen 1,9-fach an. Gemessene Sprunghöhe:
  **2,11 m vorher, 2,06 m nachher**; die Hangzeit steigt von 0,79 s auf 1,20 s.
- **Fallschaden** ab 4 m, quadratisch mit der Aufprallgeschwindigkeit, ab 15 m
  tödlich. Gemessen: 3 m = 0 Schaden, 5 m = 9, 12 m = 69, 16 m = tödlich.
  Fahrzeuge nehmen bei harter Landung ebenfalls Schaden.
- **Passanten** laufen nicht mehr im Kreis: jeder hat ein eigenes Ziel auf dem
  Gehweg, weicht herannahenden Fahrzeugen zur Seite aus, rennt bei Schüssen und
  Explosionen schreiend weg und wartet an roten Ampeln auf dem Bordstein.
- **Ampeln** an 25 Kreuzungen, je vier Masten. Die Lampen hängen in einer
  `InstancedMesh` mit Farbe je Instanz, die Masten sind statisch verschmolzen.
  Die Verkehrs-KI hält davor: gemessen bremst ein Wagen von 11 m/s ab und steht
  9,1 m vor der Kreuzung, bis es grün wird.
- **Ton** — alles aus WebAudio-Oszillatoren im Code, keine Audiodatei: Motor
  (Tonhöhe an der Drehzahl), Bremsen, Aufprall, Schüsse je Waffe, Nachladen,
  Schaltvorgang, Explosion, Regen, Donner, Sirene und Schreie. Startet erst nach
  der ersten Eingabe (Browser-Regel) und lässt sich mit **M** oder dem
  Lautsprechersymbol stummschalten.
- **Geschosse mit Flugzeit und Fallkurve** für Bazooka (85 m/s) und
  Scharfschützengewehr (320 m/s). Alles andere bleibt Hitscan. Gemessen: die
  Bazooka fällt auf 25 m rund 0,7 m, das Gewehr auf 545 m rund 0,35 m.
- **Polizeitaktik**: Straßensperren ab Stufe 3 und Hubschrauber ab Stufe 4 waren
  schon mit dem Polizeisystem da — der Prompt wollte sie erst ab 4 bzw. 5.

Panzer, Düsenjet, Monstertruck, Goldbrezeln und die Cheatcodes bleiben
unrealistisch — das ist Absicht. Gemessen über je drei Läufe à 10 s kostet der
ganze Durchgang **1,9 % Bildrate** (19,2 → 18,8 fps im Software-Renderer).

## Cuneo V12

Der Sportwagen im Autohaus (12 000 €) ist kein Kasten mit vier Rädern, sondern
ein **gelofteter Körper**: dreizehn Querschnitte entlang der Längsachse (halbe
Breite, Unterkante, Schulter, Scheitel) werden mit einer Catmull-Rom-Kurve
verbunden, jeder Querschnitt ist eine Superellipse — unten bauchig (n = 4), oben
flach (n = 2,6). Daraus entstehen Haube, Flanken, Radhäuser und das Heck in
einem Zug.

- **Zwei Materialzonen aus einem Netz**: dieselben Punkte, zwei Indexlisten.
  Eine Fläche zählt nur als dunkel, wenn alle vier Ecken dunkel sind, sonst
  bleibt sie lackiert — so fressen die Lufteinlässe nicht die halbe Flanke.
- **Kabine**: Scheibe, Dach, A- und C-Säule sind eigene Lofts über einer
  Dachlinie. Die gespiegelten Säulen werden nicht über eine negative Skalierung
  erzeugt (das kehrt die Flächen um), sondern durch Spiegeln und Umkehren der
  Ringfolge.
- **Zierlinien** (Radhauskanten, Lufteinlass, Scheinwerfergrafik, LED-Bänder,
  Rückleuchten) sind dünne Röhren an Pfaden auf der Karosserieoberfläche.
- **Eigene Räder**: Breitreifen mit Alufelge, hinten 22 % breiter, in einer
  eigenen `InstancedMesh`.
- 4,8 m lang, 2,0 m breit, 1 620 kg, 82 m/s Spitze, rund 6 500 Dreiecke.

## Polizeifahrzeuge als Modelle

Streifenwagen, Polizei-SUV und Sheriff-SUV kommen als glTF-Binärdateien aus
`modelle/`. Das Spiel liest sie mit **40 Zeilen eigenem GLB-Leser** — die
Dateien enthalten nur Dreiecke, Normalen und Materialfarben, dafür braucht es
keinen zweiten Loader und kein zweites CDN.

- Geladen wird **erst 0,9 s nach dem Start**, nacheinander und im Hintergrund.
  Bis dahin (und wenn eine Datei fehlt) fahren die alten Blechstreifenwagen —
  das Spiel läuft also auch ohne die Modelle.
- Die rund 190 Einzelnetze je Fahrzeug werden nach Materialart zu **sechs
  Netzen** verschmolzen: Lack, Metall, Leuchten, Blaulicht rot, Blaulicht blau,
  Glas. Blaulicht rot und blau sind getrennt, damit die vorhandene Blinkfolge
  die **echte Lichtleiste** des Modells ansteuert statt zweier Kisten.
- **Räder** werden herausgetrennt, einmal als Geometrie gebacken und über eine
  eigene `InstancedMesh` an alle vier Ecken gesetzt — sie drehen sich und lenken
  mit; die rechte Seite wird über eine negative Skalierung gespiegelt.
- **Innenraum** (Armaturen, Lenkrad, Sitze, Laptop, Unterboden) wird gar nicht
  erst eingelesen. Feine Zierteile (Fugen, Kennzeichenziffern, Dachnummer,
  Kühlergitter) liegen in einem eigenen Netz, das nur innerhalb von 46 Metern
  gezeichnet wird; auf Mobilgeräten entfällt es ganz.
- Dreiecke je Wagen: **37 000 am Rechner, 25 000 mobil**. Fünf Streifenwagen
  gleichzeitig im Bild kosten im Software-Renderer rund ein Viertel der
  Bildrate; auf echter Grafikhardware fällt das kaum ins Gewicht. Ohne Polizei
  im Bild ist die Bildrate unverändert (21,2 fps vorher wie nachher).

## Festnahme mit Gegenwehr

Zwei Ärgernisse sind weg:

- **Wer zurückschießt, wird nicht festgenommen.** Solange der letzte eigene
  Angriff weniger als 1,6 Sekunden her ist oder gerade eine Faust fliegt, zählt
  der Festnahme-Zähler nicht hoch; die Beamten funken stattdessen
  „10-32 · Verdächtiger ist bewaffnet und wehrt sich" und schießen.
- **Die Festnahme ist kein Blackout mehr.** Nach „Hände hoch!" bleibt
  2,8 Sekunden Zeit: **vier Mal Leertaste** (oder E/R, auf dem Handy der
  Sprungknopf) reißt los. Es kostet einen Fahndungsstern mehr und meldet
  „10-10 · Verdächtiger leistet Widerstand". Wer nicht drückt, wird wie gehabt
  nach fünf Sekunden abgeführt.

## Keine leeren Streifenwagen mehr

- In jedem Streifenwagen sitzen **Fahrer und Beifahrer sichtbar hinter den
  Scheiben**. Steigt die Besatzung aus, verschwinden sie.
- Ein Wagen, dessen Besatzung ausgestiegen ist, **bleibt stehen**. Vorher fuhr
  die leere Karosse weiter hinter dem Spieler her und nach Einsatzende sogar
  fahrerlos nach Hause.
- Die Wagen an Straßensperren gelten sofort als verlassen, ihre Beamten stehen
  davor.
- Die aufklappenden Türblätter sind entfallen — sie passten nicht zu den
  Modellen.

## Ausbauplan

[PROMPT.md](PROMPT.md) ist ein ausführlicher Arbeitsauftrag für ein weiteres
Coding-Modell: riesige Karte, Waffenmodelle mit Zielen und Munitionszähler,
Waffenrad, begehbare Läden, Wetter mit rutschigen Straßen, Shader und ein
Realismus-Durchgang. Offen ist davon noch die riesige Karte „Riesieg".
