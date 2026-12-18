# Auftrag: Grand Dead Aua erweitern

Du erweiterst ein fertiges, lauffähiges Browser-Spiel. Du schreibst es **nicht neu**.
Lies diesen Auftrag vollständig, bevor du die erste Zeile änderst.

---

## 0. Ausgangslage

* **Repo:** `https://github.com/nikesieg4/Grand-Dead-Aua`, Branch `main`
* **Der Spielcode ist eine einzige Datei: `index.html`** (~1817 Zeilen, ~146 KB).
  Dazu drei Polizeimodelle als glTF-Binärdateien in `modelle/` (zusammen 4,9 MB),
  die zur Laufzeit nachgeladen werden; fehlen sie, fährt die Polizei die alten
  gebauten Karosserien.
* Einzige Abhängigkeit: `three.js r128` von
  `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`
* Live unter `https://nikesieg4.github.io/Grand-Dead-Aua/` (GitHub Pages, Branch `main`, Wurzel)
* Oberflächensprache ist **Deutsch**. Jeder neue sichtbare Text ist deutsch.
* Es ist ein GTA-artiges Open-World-Spiel: Küstenstadt mit Raster-Straßen, Strand,
  Dorf, Bergen, Militärbasis. Zu Fuß oder mit 21 Fahrzeugtypen (11 zivile, 6 Polizei, 4 Militär) inklusive Panzer und
  Düsenjet. 36 Läden, 5 Fahndungsstufen mit Polizei und SWAT, 13 Cheatcodes.

### So fängst du an

1. Repo klonen, `index.html` **vollständig** lesen. Erst dann planen.
2. Die Datei ist extrem dicht geschrieben (längste Zeile: 1691 Zeichen). Das ist Absicht.
3. Lokal testen: `python3 -m http.server` und die Seite im Browser öffnen.
   Automatisiert testen mit Playwright (siehe Abschnitt 9).

---

## 1. Harte Regeln — Verstöße sind Abbruchkriterien

1. **Eine Datei bleibt eine Datei.** Kein Build-Schritt, kein Bundler, kein npm,
   keine Module, kein TypeScript. `index.html` muss sich weiterhin per Doppelklick
   öffnen lassen und über GitHub Pages ohne Serverlogik laufen.
2. **Keine neue Laufzeit-Abhängigkeit außer three.js r128.** Du darfst three.js-Addons
   (z. B. `EffectComposer`, `RGBELoader`) nur einbinden, wenn du sie vom **selben
   cdnjs-Pfad in Version r128** lädst und vorher per Fetch prüfst, dass die URL
   existiert. Keine Imports von unpkg/jsdelivr-Modulen, die eine andere Version ziehen.
3. **Kein `//`-Kommentar in Zeilen, die mehrere Anweisungen enthalten.** Diese Datei
   hat viele Zeilen mit 20+ Anweisungen. Ein `//` kommentiert den Rest der Zeile aus.
   Das ist in diesem Projekt schon einmal passiert und hat die komplette
   Fahrzeugphysik lahmgelegt. Nutze `/* … */` oder setze den Kommentar auf eine
   eigene Zeile.
4. **Neue `let`/`const`-Globale gehören an den Anfang des `<script>`.**
   Funktionen werden gehoistet, `let`/`const` nicht. Eine Funktion, die während der
   Weltgenerierung läuft und eine weiter unten deklarierte Konstante liest, wirft
   `Cannot access '…' before initialization`. Genau dieser Fehler ist hier schon
   aufgetreten.
5. **Niemals eine Variable innerhalb von `loop()` deklarieren, die einen Namen mit
   einer Globalen teilt.** `let` in einer Funktion überschattet die Globale im
   **gesamten** Funktionskörper, auch oberhalb der Deklaration. Schon passiert mit
   `fit` (Fitness aus der Muckibude) — das Laufen warf danach jeden Frame eine
   Exception. Prüfe jeden neuen Namen gegen die Liste in Abschnitt 3.
6. **Nichts darf kaputtgehen, was heute funktioniert.** Die Abnahmeliste in
   Abschnitt 10 ist verbindlich.
7. **Performance-Budget:** nach allen Änderungen auf einem Desktop-Browser
   ≤ 900 Draw-Calls und ≥ 50 fps bei 1920×1080, Ladezeit bis spielbar ≤ 4 s.
   Heutiger Stand: ~370–460 Draw-Calls, ~2 s Ladezeit. Miss das, rate nicht.
8. **Mobil muss spielbar bleiben.** iPhone/Safari: kein Pinch-Zoom, kein
   Doppeltipp-Zoom, keine Textauswahl, kein Rubber-Banding. Diese Absicherungen sind
   vorhanden — fass sie nicht an, und füge keine Elemente ohne `touch-action` hinzu.
9. **Alle 13 Cheatcodes müssen weiter funktionieren**, auch zusammen mit deinen
   neuen Systemen (z. B. `MOND` + neues Wetter, `JET` + neue Aerodynamik).
10. **Commit direkt auf `main`**, in sinnvollen Einzelcommits pro Feature, deutsche
    Commit-Nachrichten. Kein Pull Request.

---

## 2. Reihenfolge

Arbeite strikt in dieser Reihenfolge und **committe nach jedem Schritt mit grünem Test**.
Spätere Schritte bauen auf früheren auf.

1. Munitionszähler pro Waffe (klein, entkoppelt alles Weitere)
2. Waffenmodelle
3. Zielen
4. Waffenrad
5. Riesige Map
6. Laden-Innenräume
7. Wetter
8. Shader / Optik
9. Realismus-Pass

---

## 3. Karte des bestehenden Codes

Diese Namen existieren bereits im globalen Scope. **Verwende keinen davon neu.**

### Kern
| Name | Bedeutung |
|---|---|
| `T` | Alias für `THREE` |
| `$(id)` | `document.getElementById` |
| `R()` | `Math.random` |
| `pick(a)` | zufälliges Element |
| `scene`, `cam`, `ren` | three.js-Grundobjekte. `cam` ist `PerspectiveCamera(65, 1, .5, 1100)` |
| `LOW` | true auf Touch-Geräten / schwacher CPU |
| `PR` | aktuelle Pixelratio, wird adaptiv nachgeregelt |
| `mat(hex)` | **gecachte** `MeshStandardMaterial`. Gleiche Farbe = dasselbe Material-Objekt |
| `mesh(g,m,x,y,z,parent)` / `box(w,h,d,c,x,y,z,parent)` | Baufunktionen, setzen Schatten |
| `loop(now)` | Hauptschleife. `dt` ist auf **0,05 s gedeckelt** |
| `update(dt)` | Spiellogik: Passanten, Polizei, Job, Brezeln |
| `post(dt)` | Nachlauf: Tod, Türen, Verhaftung, umgefallene Figuren |

### Kollision — zentral, lies das genau
```js
solids = [ {x, z, w, d, h}, … ]   // w,d = HALBE Ausdehnung; h = Oberkante in Metern
```
* `buildSolidGrid()` baut einmalig einen Raster-Index (`SG`, Zellgröße `SC=24`).
  **Wird genau einmal aufgerufen, direkt vor `requestAnimationFrame(loop)`.**
  Jedes `solids.push` nach diesem Aufruf ist für die Kollision unsichtbar.
  Wenn du zur Laufzeit Hindernisse hinzufügst, musst du den Index ergänzen.
* `blocked(x,z,r,y)` — `true`, wenn blockiert. **Ohne `y`** blockt jedes Hindernis
  (so rechnen Passanten, Polizisten, Sichtlinien und die Weltgenerierung).
  **Mit `y`** (Fußhöhe) blockt nur, was höher reicht als `y + STEP` (`STEP = .5`).
* `groundAt(x,z,r,y)` — Oberkante des begehbaren Bodens, `0` = Straßenniveau.
* `solidHit(x,z,r,y)` — wie `blocked`, aber **ohne** Weltgrenzen-Prüfung.
* Weltgrenzen stecken hart in `blocked`: `x < -750 || x > 298 || |z| > 750`.
* Berge haben `h = 1e4` und sind damit nie begehbar.

### Figuren
* `human(shirt, skin, pants, hair)` → `Group` mit `.body`, `.legs[2]`, `.arms[2]`.
  Jedes Element von `.arms` ist `[schulterGelenk, ellbogenGelenk]`.
* **`human()` ruft am Ende `bakeInto()` auf** und verschmilzt die starren Körperteile
  zu wenigen Meshes. Alles, was du **nach** dem Aufruf an `g.body` oder ein Gelenk
  hängst, bleibt ein eigenes Mesh — genau so hängen Helme und Gewehre dran.
  Hänge Waffen an `g.arms[1][1]` (rechter Unterarm).
* `walk(g, t, a, run)` — Laufzyklus über inverse Kinematik.
  `arms(g, schulter, ellbogen)`, `kneel(g, k)`.
* `me` = Spielerfigur. `peds[]`, `cops[]`, `officers[]`, `soldiers[]`.

### Fahrzeuge
* `cars[]` mit `{g, t, a, m, v, vy, ai, paint, fuel, st, …}`
  — `g` Group, `t` Typ, `a` Blickrichtung, `m` Bewegungsrichtung (Drift),
  `v` m/s, `ai` KI-Verkehr, `paint` eigenes Material pro Auto.
* **Geometrie wird pro Typ einmal gebacken und in `t._p` gecacht.** Alle Autos eines
  Typs teilen sich dieselben Geometrien; nur `paint` ist je Auto eigen.
  Wenn du Fahrzeuge optisch änderst, ändere `carBody()` **vor** dem ersten `car()`-Aufruf
  oder leere `t._p`.
* **Die Räder drehen sich nicht und lenken nicht ein** — sie sind Teil der gebackenen
  Karosserie. Für Radanimation musst du sie aus `carBody()` herauslösen.
* KI-Verkehr: `lanePt`, `aiSet`, `aiNext`, `aiFree`, `aiDrive`, `traffic()`.
  Spurmodell auf dem Raster, Gitterlinien alle 60 m von −240 bis +240,
  Spurversatz `LANE = 3.4`, an Kreuzungen 60 % geradeaus.
* `circles(c,x,z)` liefert Kollisionskreise entlang der Fahrzeuglänge, `overlap`, `inCar`.
* `carFloor(c)` — Bodenhöhe unter einem Fahrzeug (Dächer).

### Zustand
```js
hp=100, money=300, stars=0, ammo=0, weapon='Faust', job=null, cool=0,
owned=['Faust'], bag={Döner:1, Kanister:0},
guns = { Faust:[4,.4], Pistole:[40,.35], Blitzer:[35,.1], 'Brezel-Bazooka':[60,1.2] }
//        ^ [Reichweite in m, Nachladezeit in s]
drive, yaw, pitch, camD, hvy, onGround, dead, arrest, fit, punch, on{…Cheats}, keys{…}
```

### Tasten (aktuell)
`W A S D`/Pfeile bewegen · `Shift` rennen · `Space` springen/bremsen/driften ·
`Q`/`E` umdrehen · `R` oder `Enter` ein-/aussteigen · `G` Laden · `F` angreifen ·
`I` Inventar · `T` Handy · `1`–`4` Waffe.
Frei und gut erreichbar: `Z`, `X`, `C`, `V`, `B`, `H`, `M`, `Tab`, rechte Maustaste.

### HUD-Elemente
`#hud` (links, Text + ausblendbare Hilfe `#help`), `#stars` (über der Karte),
`#map` (Canvas, 140×140), `#hp`/`#hpf`/`#hpt` (Leiste unter der Karte),
`#msg` (Mitteilung Bildmitte), `#menu` (Ladenmenü), `#phone` (Cheats),
`#touch` (Mobil-Tastenfeld, 4 Spalten), `#wasted` (Todesbildschirm).
`say(text)` zeigt eine Mitteilung für 1,8 s.

### Optimierungen, die du respektieren musst
* `mergeStatic()` läuft **einmal vor dem Spielstart** und verschmilzt alle statischen
  Meshes nach Material und 520-m-Region zu wenigen großen Meshes; die Einzel-Meshes
  werden dabei aus der Szene entfernt und sind danach **nicht mehr referenzierbar**.
  Ausgenommen sind `sea`, `beam` und `pretzels`.
  → Alles, was sich bewegen oder umschalten soll, muss **nach** `mergeStatic()`
  erzeugt werden oder in der Ausnahmeliste stehen.
* Merged Meshes haben `matrixAutoUpdate = false`.
* Die Minikarte rendert eine statische Ebene einmal in ein Offscreen-Canvas
  (`MOFF`, Bereich `MX=-950, MZ=-970, MW=1520, MH=1940`, Maßstab `MS=.5`) und
  blittet sie pro Frame.
* HUD wird nur 10×/s aktualisiert, Ladenschilder ab 190 m ausgeblendet,
  Passanten ab 115 m.
* Die Renderauflösung regelt sich automatisch (`PR`) zwischen 0,75 und 1,5.

### Bekannte Altlasten (darfst du gern mitfixen)
* `near(x,z,pad)` kennt nur die Überlandstraßen und Läden, **nicht** das städtische
  Straßenraster. Dadurch kann eine Streuhütte nah an einer Fahrspur landen.
* Tankfüllung reicht nur ~2 km, die Karte ist 1,5 km lang.
* Die Laternen sind `MeshBasicMaterial` und leuchten nichts an — nachts ist es
  schlicht dunkel.
* Das Spiel hat **keinerlei Ton**.

---

## 4. Feature A — Riesige Map

**Ziel:** Die Welt soll sich deutlich größer anfühlen, mindestens Kantenlänge
**6000 × 6000 m** statt heute ~1050 × 1500 m, ohne dass Ladezeit oder Framerate
das Budget aus Regel 7 reißen.

### Pflichtumbauten (vergisst du einen, ist die Welt kaputt)
1. **Weltgrenzen in `blocked()`** — die harten Zahlen `-750 / 298 / 750` ersetzen.
   Führe stattdessen `const WORLD = {x0,x1,z0,z1}` am Dateianfang ein und nutze es
   überall. Suche nach **allen** Stellen mit diesen Zahlen; sie stehen außerdem in
   der Flughöhen-Begrenzung der Fahrzeuge und im Respawn.
2. **Straßenraster der Verkehrs-KI** — `aiNext()` begrenzt auf `|gx|,|gz| <= 240`.
   Muss auf das neue Raster wachsen. Die Spurlogik selbst kann bleiben.
3. **Minikarte** — `MX/MZ/MW/MH` und das Offscreen-Canvas. Bei 6000 m und `MS=.5`
   wäre das Canvas 3000 px breit. Lösung: Maßstab senken **und** eine Zoomstufe
   einführen, sonst sieht man auf der Karte nichts mehr. Empfehlung: Karte zeigt
   einen Ausschnitt von ~400 m, dazu per Taste `M` eine Vollbildkarte.
4. **Nebel und `cam.far`** — heute `Fog(0x8fc4ee, 200, 850)` und `far = 1100`.
   Bei größerer Welt musst du beides anheben **oder** mit Chunk-Sichtbarkeit
   arbeiten. Nebel ist dein Freund: er versteckt die Nachladegrenze.
5. **Kollisionsraster** — `SC = 24` ist für eine 6-km-Welt zu fein; prüfe, ob der
   Index-Aufbau noch schnell genug ist, und passe die Zellgröße an.
6. **`mergeStatic()`-Regionen** — `CELL = 520` erzeugt bei 6 km sehr viele Buckets.
   Passe die Zellgröße an und miss die Draw-Calls danach.
7. **Berge, Meer, Strand, Dorf, Militärbasis** liegen an festen Koordinaten und
   müssen mitwachsen oder sinnvoll neu platziert werden.

### Inhaltliche Anforderung
Eine 6-km-Fläche mit demselben Rasterviertel wiederholt ist langweilig. Baue
mindestens **vier unterscheidbare Gegenden**, z. B.: Innenstadt mit Hochhäusern,
Vorstadt mit Einfamilienhäusern, Industriegebiet mit Hallen und Kränen,
Landschaft mit Feldern und Waldstücken. Verbinde sie mit einer Schnellstraße.

### Pflicht: Chunk-System
Erzeuge die Welt **nicht** komplett beim Start. Teile sie in Kacheln (Vorschlag:
500 × 500 m), erzeuge jede Kachel beim ersten Betreten und verschmelze sie dann
einzeln mit der vorhandenen Merge-Logik. Räume Kacheln ab einer Entfernung wieder ab
(`geometry.dispose()`, `scene.remove`, Einträge aus `solids` und dem Raster-Index
entfernen). Belege mit einer Messung, dass der Speicher nicht wächst, wenn man
10 Minuten durch die Welt fährt.

**Abnahme:** Von einer Ecke zur anderen fahren, ohne Ruckler > 100 ms, ohne Löcher
im Boden, ohne dass Verkehr oder Polizei verschwinden. Draw-Calls im Budget.

---

## 5. Feature B — Waffenmodelle  ·  ERLEDIGT

> Umgesetzt in einem früheren Beitrag: fünf gebackene Modelle, Mündungsfeuer.

**Heute:** Waffen sind reine Strings. In der Hand ist nichts zu sehen.

**Soll:** Für jede Waffe ein sichtbares Modell in der rechten Hand der Spielerfigur,
gebaut aus Boxen und Zylindern im Stil des Spiels (kantig, flat shaded, kräftige
Farben) — **keine externen Modelldateien**.

* Waffen: **Faust** (kein Modell), **Pistole**, **Blitzer** (Maschinenpistole),
  **Brezel-Bazooka** (Rohr mit goldener Brezel als Visier).
  Ergänze mindestens zwei weitere: **Schrotflinte** und **Scharfschützengewehr**.
* Anbindepunkt: `me.arms[1][1]` (rechter Unterarm). Beachte: `human()` hat die
  starren Körperteile bereits verschmolzen — hänge die Waffe **nach** dem Aufruf an.
* Nur die aktive Waffe ist sichtbar; Wechsel schaltet `visible` um, erzeugt kein
  neues Mesh.
* Beim Laufen und Rennen muss die Waffe mitschwingen — das macht die Gelenkhierarchie
  automatisch, wenn du korrekt anhängst. Prüfe es im Bild.
* Mündungsfeuer: kurzer Lichtblitz (0,05 s) plus `PointLight` an der Mündung.
  Das `PointLight` darf **nicht** pro Schuss neu erzeugt werden — eines
  wiederverwenden.
* Die Polizisten tragen schon ein angedeutetes Gewehr (`box(.1,.45,.14,…)` am
  Ellbogen). Ersetze es durch ein richtiges Modell.
* Fertige Geometrien **einmal** bauen und zwischen allen Figuren teilen (wie `t._p`
  bei den Autos). 45 Passanten × eigenes Waffenmesh wäre Verschwendung.

**Abnahme:** Jede Waffe sichtbar, korrekt in der Hand, schwingt beim Laufen mit,
Mündungsfeuer beim Schuss, keine zusätzlichen Draw-Calls im zweistelligen Bereich.

---

## 6. Feature C — Zielen  ·  ERLEDIGT

> Umgesetzt: Zielmodus auf rechter Maustaste, `V` und Touch-Knopf `◎`,
> Schulterkamera, Blickfeld 65°→50°, Fadenkreuz mit Streuungsanzeige,
> Raycast mit Wandprüfung, 1,5°-Zielhilfe, Kopftreffer mit doppeltem Schaden.
> Die folgende Beschreibung bleibt als Nachweis stehen.

**Heute:** `attack()` sucht Ziele über einen Kegeltest
(`(ex*dx+ez*dz)/d > (weapon=='Faust'?.4:.9)`) in Blickrichtung. Es gibt kein Fadenkreuz.

**Soll:**
* **Rechte Maustaste halten** (zusätzlich Taste `V`, und auf Mobil eine eigene
  Touch-Taste) = Zielmodus.
* Im Zielmodus: Kamera fährt über die Schulter nach rechts und näher heran
  (nutze die bestehende `camD`-Glättung, nicht hart umschalten), Blickfeld von 65°
  auf ~50° (sanft interpoliert), Fadenkreuz in der Bildmitte, Figur dreht sich mit
  der Kamera (`ha = yaw`).
* Treffer über **Raycast aus der Kameramitte**, nicht mehr über den Kegel.
  Nutze `T.Raycaster`. Prüfe gegen Figuren und Fahrzeuge, und gegen die Welt, damit
  man nicht durch Wände trifft — für die Welt reicht ein Schrittraster über
  `solidHit` entlang des Strahls (`sees()` macht das schon ähnlich).
* **Zielhilfe** nur ganz leicht: Wenn der Strahl innerhalb von 1,5° an einem Gegner
  vorbeigeht, gilt er als Treffer. Nicht mehr — kein Aimbot.
* Trefferzone: Kopftreffer (oberste 0,35 m der Figur) = doppelter Schaden,
  sichtbares Feedback (kurzer roter Marker).
* Ohne Zielmodus bleibt der bisherige Kegeltest als Hüftschuss erhalten,
  aber mit deutlich schlechterer Streuung.
* Streuung: Im Stehen am kleinsten, beim Gehen größer, beim Rennen am größten,
  im Zielmodus halbiert. Das Fadenkreuz muss die aktuelle Streuung anzeigen
  (vier Striche, die auseinandergehen).

**Abnahme:** Mit gehaltener rechter Maustaste auf einen 40 m entfernten Passanten
zielen und treffen; durch eine Hauswand hindurch **nicht** treffen;
Fadenkreuz öffnet sich beim Rennen sichtbar.

---

## 7. Feature D — Waffenrad  ·  ERLEDIGT

> Umgesetzt: `Tab` halten bzw. Touch-Knopf `☰`, Zeitlupe 0,2 auf `dt`,
> Canvas-Overlay mit sechs Segmenten, Munition je Waffe, ausgegraute
> Waffen, Auswahl per Maus, Mausrad und Ziffern.

**Soll:** Ein radiales Auswahlmenü, wie man es aus GTA kennt.

* Öffnen durch **Halten** von `Tab` (Mobil: eigene Touch-Taste). Loslassen wählt aus.
* Während das Rad offen ist, läuft das Spiel in **Zeitlupe** (Faktor 0,2 auf `dt`,
  aber **nicht** auf die UI-Animation). Achtung: `dt` wird in `loop()` berechnet und
  an `update`/`post` weitergereicht — skaliere an genau einer Stelle.
* Darstellung: HTML/CSS-Overlay oder ein zweites Canvas — **nicht** in der 3D-Szene.
  Das ist einfacher, schärfer und billiger.
* Segmente: alle Einträge aus `owned`, jeweils mit Name, Symbol und
  **Munition dieser Waffe** (siehe Feature E). Nicht besessene Waffen als leere,
  ausgegraute Segmente anzeigen, damit man sieht, was es gibt.
* Auswahl per Mausrichtung relativ zur Bildmitte (Winkel → Segment),
  zusätzlich per Zifferntasten und Mausrad.
* Das aktive Segment wird hervorgehoben und der Waffenname groß angezeigt.
* `weapon` wird beim Loslassen gesetzt, die sichtbaren Waffenmodelle umgeschaltet.
* Die bestehenden Tasten `1`–`4` müssen weiter funktionieren.

**Abnahme:** Rad öffnet beim Halten, Zeit läuft sichtbar langsamer, Auswahl per Maus
funktioniert, Loslassen wechselt die Waffe, Spiel läuft danach wieder normal schnell.
Bei nur einer besessenen Waffe darf nichts abstürzen.

---

## 8. Feature E — Munition pro Waffe  ·  ERLEDIGT

> Umgesetzt in einem früheren Beitrag: Magazine, Reserve, Nachladen mit `H`.

**Heute:** `ammo` ist **eine einzige globale Zahl für alle Waffen**. Wer eine
Bazooka kauft, bekommt die Pistolenmunition dazugezählt. Das ist ein Fehler.

**Soll:**
```js
const ammo = { Pistole: 0, Blitzer: 0, 'Brezel-Bazooka': 0, … }   // je Waffe
const mag  = { Pistole: 12, Blitzer: 30, … }                       // Magazingröße
let   inMag = { … }                                                // im Magazin
```
* **Alle** Lesestellen der alten Variable `ammo` umstellen. Sie kommt vor in:
  `attack()`, der HUD-Zeile, `shop()` (Waffenkauf, Supermarkt „30 Schuss"),
  `inventory()`. Grep nach `ammo` und arbeite die Liste vollständig ab.
* **Nachladen** mit Taste `H` und automatisch, wenn das Magazin leer ist.
  Nachladezeit je Waffe, währenddessen keine Schüsse, Nachladeanimation am Arm
  (`arms()` benutzen, wie es die Polizisten schon tun).
* **HUD-Anzeige unten rechts**, im Stil der vorhandenen HP-Leiste:
  Waffensymbol, `Magazin / Vorrat` (z. B. `12 / 48`), rot blinkend bei leerem Magazin.
  Bei der Faust bleibt der Zähler ausgeblendet.
* Beim Waffenkauf im Laden wird nur die Munition **dieser** Waffe aufgefüllt.
* Munition wird beim Tod **nicht** zurückgesetzt (nur Leben, Sterne, 100 € Kosten).

**Abnahme:** Pistole und Bazooka getrennt befüllen, leerschießen, nachladen,
HUD-Zähler stimmt, Supermarkt-Munition landet bei der richtigen Waffe.

---

## 9. Feature F — Läden zum Betreten (Instanzen)  ·  ERLEDIGT

**Heute:** Läden sind nur Fassaden mit einem farbigen Ring davor; `G` öffnet ein
HTML-Menü. 36 Läden in 12 Sorten (`SHOPS[]` mit `{x, z, k, n, c}`, `k` ist die Sorte:
`food, gun, gas, cop, job, car, clothes, market, hospital, paint, casino, gym`).

**Soll:** Man geht durch die Tür und steht **in einem Innenraum**.

* **Pro Sorte genau ein Innenraum-Bauplan**, nicht pro Laden. 12 Baupläne.
  Zur Laufzeit wird der Raum einmal gebaut und wiederverwendet.
* **Instanz-Technik:** Innenräume liegen weit außerhalb der Welt (z. B. bei
  `y = 2000`), damit sie nie mit der Außenwelt kollidieren. Beim Betreten:
  Spieler dorthin teleportieren, Außenwelt-Gruppe auf `visible = false`,
  Nebel und Himmel auf Innenraumwerte umstellen, Minikarte durch einen Grundriss
  oder ein Ladenschild ersetzen. Beim Verlassen alles zurück.
  **Das spart Rechenzeit und ist der Grund für die Trennung — nutze es.**
* **Türen:** An jeder Ladenfassade eine sichtbare Tür mit Leuchtmarkierung.
  Betreten mit `G` davor (ersetzt den Ring), Verlassen mit `G` an der Innentür.
  Ein kurzes Schwarzblenden (0,3 s) kaschiert den Wechsel.
* **Einrichtung je Sorte**, mindestens: Theke, Verkäuferfigur (nutze `human()`),
  Regale/Ausstellungsstücke, Beleuchtung. Der Waffenladen zeigt die Waffenmodelle
  aus Feature B in einer Vitrine; das Autohaus zeigt echte Fahrzeuge aus `types`;
  das Casino hat Automaten; die Muckibude Geräte.
* Das bestehende Kaufmenü bleibt, wird aber **an der Theke** ausgelöst und
  passt optisch dazu.
* **Fahrzeuge bleiben draußen.** Wer fährt, muss erst aussteigen.
  Tankstelle und Lackiererei bleiben Außenbereiche (dort fährt man vor) —
  sie bekommen keinen Innenraum.
* Polizei darf nicht hineinlaufen, aber **wartet draußen**: Wer mit Sternen
  hineingeht, findet beim Verlassen die Streifen vor der Tür.
* Der Innenraum braucht Kollision: Wände über `solids` + Raster-Index.
  Da der Index statisch aufgebaut wird, ergänze ihn beim Bauen der Räume
  **vor** dem Spielstart oder erweitere `buildSolidGrid` um ein Nachtragen.

**Abnahme:** Jede der 12 Sorten betretbar und verlassbar, kein Durchlaufen von
Wänden, Kaufen funktioniert drinnen, Minikarte sinnvoll, keine Außenwelt sichtbar,
Framerate im Innenraum mindestens so gut wie draußen.

---

## 10. Feature G — Wetter

**Soll:** Ein Wettersystem, das sichtbar ist **und das Fahrverhalten ändert**.

### Zustände
`klar`, `bewölkt`, `Regen`, `Gewitter`, `Nebel`, `Schnee`.
Ein Zustandswert `wet` von 0 (trocken) bis 1 (klatschnass), der bei Regen steigt
und danach **langsam** abtrocknet (Minuten, nicht Sekunden). Wetterwechsel fließend
über 20–40 s, nicht schlagartig.

### Sichtbar
* **Regen:** `Points`-System mit einigen tausend Tropfen in einem Zylinder um die
  Kamera, der mitwandert. Tropfen sind kurze Striche in Fallrichtung, nicht Punkte.
  Pfützen auf der Straße: Erhöhe `metalness`/senke `roughness` der Straßenmaterialien
  in Abhängigkeit von `wet`. **Achtung:** `mat()` cacht Materialien — eine Änderung
  wirkt auf alle Objekte derselben Farbe. Das ist hier erwünscht, aber prüfe, dass
  nicht versehentlich Hausfassaden mitglänzen.
* **Gewitter:** Blitze als kurzzeitige Erhöhung von `hemi.intensity` plus
  weißes Aufblitzen des Himmels, Donner zeitversetzt (ohne Ton: Bildschirmzittern).
* **Nebel:** `scene.fog.near/far` animieren; Sichtweite bis auf 60 m herunter.
* **Schnee:** langsamere, taumelnde Partikel; Boden wird heller (Materialfarbe
  interpolieren).
* **Nasse Straße bei Nacht:** Die Scheinwerfer der Autos sollen sich spiegeln —
  reicht als billiger Trick über ein zusätzliches, additiv gemischtes Quad.
* Wolkendecke: Himmelsfarbe und `sun.intensity` mit dem Zustand koppeln.

### Spürbar — das ist der wichtige Teil
* **Straßen werden rutschig.** In der Fahrphysik steht heute:
  ```js
  c.m += slip * Math.min(1, (Math.abs(c.spin||0) > .3 ? .4 : hb ? 1.3 : 7) * dt);
  ```
  `c.m` ist die Bewegungsrichtung, `c.a` die Blickrichtung; die Zahl bestimmt, wie
  schnell die Bewegungsrichtung der Blickrichtung folgt — das ist der Grip.
  Senke ihn mit `wet` auf bis zu 35 %. Zusätzlich: geringere Bremswirkung,
  längerer Anhalteweg, früheres Ausbrechen beim Lenken, mehr Driftwinkel.
  Die Bremsspuren (`skid`) sollen bei Nässe früher entstehen.
* **Jets fliegen schlechter.** Heute steigt der Jet schlicht mit 25 m/s bei
  `v > 30`. Bei Wind/Gewitter:
  Turbulenz (Rauschen auf Nick- und Rollwinkel), höhere Mindestgeschwindigkeit für
  Auftrieb, Abdrift quer zur Flugrichtung, bei Gewitter zusätzlich Böen, die die
  Höhe sprunghaft ändern. Der Jet darf dadurch **abstürzen** können.
* **Sicht und Polizei:** Bei Nebel und Starkregen sieht die Polizei kürzer
  (`sees()` und die Sichtweiten in `update()` mit einem Faktor versehen).
* **Fußgänger:** Bei Regen schneller laufen, weniger auf der Straße.

### Steuerung
* Wetter wechselt automatisch über die Zeit.
* Neue Cheatcodes im Handy: `REGEN`, `SCHNEE`, `STURM`, `SONNE`.
* Ein kleines Wettersymbol neben der Minikarte.

**Abnahme:** Bei `wet = 1` ist der Bremsweg messbar mindestens 60 % länger als bei
`wet = 0` (miss es mit einem Skript); der Jet verliert bei Sturm sichtbar die Linie;
Regen kostet nicht mehr als 15 % Framerate.

---

## 11. Feature H — Shader und Optik · ERLEDIGT

**Soll:** Das Spiel soll deutlich besser aussehen, ohne das Budget zu sprengen und
ohne den kantigen Stil aufzugeben.

Pflicht:
* **Himmel** als Gradient-Shader (`ShaderMaterial` auf einer umgedrehten Kugel)
  statt der heutigen Volltonfarbe, mit Tageszeit-abhängiger Färbung.
* **Wasser** mit echtem Shader: bewegte Normalen, Spiegelung der Himmelsfarbe,
  Schaumkante am Strand. Heute ist das Meer eine flache Box mit `metalness`.
* **Tag-Nacht-Zyklus** über ~20 Minuten: Sonnenstand, Farbtemperatur, Himmel,
  Nebelfarbe. Der `NACHT`-Cheat schaltet weiterhin hart um.
* **Echte Straßenlaternen bei Nacht.** Heute leuchten sie nur zum Schein.
  Nutze wenige `PointLight` und schalte nur die 6–8 nächsten ein — niemals alle.
* **Scheinwerfer** der Fahrzeuge als Lichtkegel bei Nacht (ebenfalls begrenzt auf
  das eigene Fahrzeug und die nächsten Verfolger).

Optional, nur wenn das Budget es hergibt und du es gemessen hast:
* `EffectComposer` mit sparsamem Bloom für Lichter und Mündungsfeuer.
* Leichtes Vignette/Farbgrading passend zum Wetter.
* Kontaktschatten unter Figuren und Fahrzeugen (billiges Blob-Decal) —
  wirkt oft besser als eine größere Schattenkarte.

**Verboten:** Nichts, was auf Mobilgeräten die Framerate halbiert. Wenn ein Effekt
teuer ist, schalte ihn über die vorhandene `LOW`-Konstante ab.

---

## 12. Feature I — Realismus-Pass  ·  ERLEDIGT

Der Auftrag lautet: **alles, was unrealistisch ist, realistisch machen.** Das ist die
Liste der konkreten Punkte. Arbeite sie ab und hake sie ab.

### Fahrzeuge
1. **Räder drehen sich nicht.** Sie sind in die gebackene Karosserie eingeschmolzen.
   Löse sie heraus, lass sie sich proportional zur Geschwindigkeit drehen, und
   lass die **Vorderräder einlenken** (`c.st` ist der Lenkeinschlag).
2. **Keine Federung.** Karosserie soll bei Beschleunigung hinten einfedern, beim
   Bremsen vorne eintauchen, in Kurven zur Seite rollen. Reicht als Rotation der
   Karosserie-Gruppe, kein echtes Federmodell nötig.
3. **Keine Schadensmodellierung.** Führe `c.hp` ein: Aufprall macht Schaden abhängig
   von der Differenzgeschwindigkeit. Folgen: Rauch ab 50 %, Feuer ab 20 %,
   Explosion bei 0 mit Flächenschaden. Lack zerkratzt (Farbe abdunkeln),
   Scheinwerfer gehen aus.
4. **Kollision ohne Masse.** Ein Mini wirft heute einen LKW genauso weit wie
   umgekehrt. Rechne mit einer Masse je Typ (grob aus `w * l * h`), Impulserhaltung.
5. **Tankinhalt:** reicht nur ~2 km. Realistisch ist ein Vielfaches —
   rechne Verbrauch pro 100 km und setze den Tank auf eine Reichweite,
   die zur neuen Kartengröße passt.
6. **Motorbremse, Gangstufen:** Beschleunigung soll mit der Geschwindigkeit abnehmen
   (ist teilweise da), aber hörbar/sichtbar gestuft sein.

### Figuren und Welt
7. **Schwerkraft ist 28 m/s²** statt 9,81. Stelle sie auf einen realistischen Wert
   und passe Sprungkraft, Jet-Steigrate und Auto-Sprünge so an, dass sich das Spiel
   **nicht schlechter** anfühlt. Das ist Feinarbeit — miss die Sprunghöhe vorher und
   nachher.
8. **Kein Fallschaden.** Ab ~4 m Fallhöhe Schaden, quadratisch mit der
   Aufprallgeschwindigkeit, ab ~15 m tödlich. (Jetzt wichtig, weil man seit kurzem
   auf Dächer kommt.)
9. **Passanten laufen auf festen Quadraten im Kreis** und reagieren auf nichts.
   Sie sollen: vor Fahrzeugen ausweichen, bei Schüssen in Deckung rennen und
   schreien, sich an Ampeln halten, verschiedene Ziele ansteuern.
10. **Keine Ampeln, keine Vorfahrt.** Baue Ampeln an die Kreuzungen und bring die
    Verkehrs-KI dazu, sie zu beachten (`aiFree` ist der richtige Ort).
11. **Keine Geräusche.** Das Spiel ist komplett stumm. Erzeuge Töne per
    **WebAudio-Oszillatoren im Code** — keine Audiodateien, Regel 1 gilt.
    Mindestens: Motor (Tonhöhe an `c.v` gekoppelt), Bremsen, Aufprall, Schüsse,
    Nachladen, Regen, Donner, Sirene. Alles über einen Master-Regler stummschaltbar,
    und **erst nach der ersten Nutzereingabe starten** (Browser-Autoplay-Regel).
12. **Schüsse sind sofort am Ziel.** Gib Projektilen eine Flugzeit und Fallkurve,
    zumindest für Bazooka und Scharfschützengewehr.
13. **Polizei kennt keine Taktik jenseits des PIT-Manövers.** Straßensperren bei 4+
    Sternen, Hubschrauber bei 5 Sternen wären die logische Erweiterung.

### Grenze des Realismus — wichtig
Panzer, Düsenjet, Monstertruck, Goldbrezeln und die Cheatcodes sind **Absicht** und
bleiben. „Realistisch" heißt hier: glaubwürdige Physik und Reaktionen, **nicht**
Spielspaß wegnehmen. Fasse alle neuen Zahlen in **einem** Konfigurationsobjekt am
Dateianfang zusammen, damit man sie an einer Stelle nachjustieren kann:
```js
const CFG = { gravity: 9.81, jump: 5.2, fallDamageFrom: 4, fuelPer100km: 8, … };
```

---

## 13. Testprotokoll — verbindlich

Nach **jedem** der neun Schritte aus Abschnitt 2 führst du diesen Test aus und
zeigst das Ergebnis. Ein Schritt ohne grünen Test wird nicht committet.

Nutze Playwright (headless Chromium reicht):

```js
const { chromium } = require('playwright');
const pg = await (await chromium.launch()).newPage({viewport:{width:1280,height:720}});
const errs = [];
pg.on('pageerror', e => errs.push(e.message));
pg.on('console',  m => { if (m.type() === 'error') errs.push(m.text()) });
pg.on('requestfailed', r => errs.push('REQ ' + r.url()));
await pg.goto('http://localhost:8000/index.html');
await pg.waitForFunction(() => typeof cars !== 'undefined' && cars.length > 40);
```

**`errs` muss am Ende jedes Tests leer sein.** Eine stumme Exception pro Frame
macht sich in diesem Projekt sonst nicht bemerkbar — das ist hier schon zweimal
passiert (einmal Variablen-Shadowing, einmal ein verunglückter Kommentar).

Prüfe mindestens:

| # | Prüfung | Erwartung |
|---|---|---|
| 1 | Laden | keine Fehler, spielbar < 4 s |
| 2 | `ren.info.render.calls` | ≤ 900 |
| 3 | fps über 3 s gemessen | ≥ 50 auf Desktop |
| 4 | `W` 3 s gedrückt | Figur bewegt sich, `y` bleibt plausibel |
| 5 | `Q`/`E` 1,5 s | `yaw` ändert sich gegenläufig |
| 6 | `R` am Auto | eingestiegen; nochmal `R` → ausgestiegen |
| 7 | 10 s Vollgas | Auto fährt, steckt in keinem Gebäude |
| 8 | Verkehr 30 s beobachten | kein Auto in einem `solids`-Eintrag, keine Positionssprünge > 10 m |
| 9 | `G` im Laden-Ring | Menü/Innenraum öffnet |
| 10 | Waffe kaufen, schießen, nachladen | Munition stimmt, HUD stimmt |
| 11 | `hp = 0` setzen | WASTED, danach Neustart in der Nähe, `stars = 0` |
| 12 | Von 20 m auf ein Hausdach fallen | landet auf dem Dach, läuft dort |
| 13 | Alle 13 + neue Cheats nacheinander auslösen | keine Fehler |
| 14 | iPhone-Emulation (`devices['iPhone 13']`) | Touch-Feld sichtbar, keine Fehler, kein Zoom |
| 15 | 10 min Dauerlauf durch die Welt | Speicher stabil, keine Fehler |

Zusätzlich für die neuen Features die jeweiligen Abnahmekriterien aus den
Abschnitten 4–12.

---

## 14. Fertig ist es, wenn

* alle neun Features umgesetzt und einzeln committet sind,
* das Testprotokoll aus Abschnitt 13 vollständig grün ist,
* `index.html` weiterhin eine einzige Datei ohne Build-Schritt ist,
* die Seite auf GitHub Pages läuft,
* und du in einer Abschlussnachricht **ehrlich** auflistest: was fertig ist, was du
  bewusst anders gelöst hast als hier beschrieben (mit Begründung), was du nicht
  geschafft hast, und welche Messwerte du erreicht hast.

Wenn etwas in diesem Auftrag widersprüchlich oder technisch unsinnig ist, sag es,
statt es stillschweigend zu umgehen.

---

## 13. Polizei- und Verfolgungssystem · ERLEDIGT

Umgesetzt am 15.12.2026 nach dem Game-Design-Dokument des Nutzers:

- Sechs Fahndungsstufen mit eigener Einsatztabelle (`STUFE`), Dispatch mit
  Vorlaufzeit statt „ein Wagen je Stern“.
- Einheiten: Streife, Sheriff, Krad, Autobahnstreife, Zivilfahnder, SWAT,
  Hundestaffel mit Diensthund, Hubschrauber mit Suchscheinwerfer.
- Phasen Entdeckung → Verfolgung → Suchraster → Einsatzende, Funkmeldungen mit
  Codes, Einsatzprotokoll im Inventar, Suchkreis auf der Karte.
- Zeugen, acht Überwachungskameras, Fahrzeugbeschreibung, Straßensperren,
  Sicht nach Wetter und Tageszeit, eigene Reaktionszeiten je Einheit.

Offen bleiben aus dem Dokument: Funk mit echten Stimmen (kein Ton im Spiel) und
Kennzeichen als sichtbares Modell.

---

## 14. Shader, Himmel und Tag-Nacht · ERLEDIGT

Umgesetzt am 16.12.2026: Gradient-Himmel als `ShaderMaterial` mit Sonne, Mond
und Sternen, Wasser-Shader mit bewegten Normalen, Himmelsspiegelung und
Schaumkante, Tag-Nacht-Zyklus über 20 Minuten (`NACHT` schaltet weiter hart um),
Straßenlaternen als wenige `PointLight` am nächsten Mast und Scheinwerfer als
`SpotLight` für eigenes Fahrzeug und nächsten Verfolger. Die Nachtlichter
verlassen tagsüber die Szene, damit sie nichts kosten.

Nicht gebaut (im Prompt als optional markiert): `EffectComposer`/Bloom,
Vignette und Blob-Schatten.

---

## 15. Läden zum Betreten · ERLEDIGT

Umgesetzt am 17.12.2026: zehn Innenräume (einer je Sorte, `gas` und `paint`
bleiben laut Prompt Außenbereiche), gebaut beim Laden bei `x = 1300 + i*60`
und über die `x > 900`-Abzweigung in `blocked`/`solidHit`/`groundAt` von der
Welt getrennt. Türen statt Ringe an den Fassaden, Schwarzblende beim Wechsel,
Theke mit Verkäuferfigur, Grundriss auf der Minikarte, Polizei wartet draußen.
Gemessen: 35,1 fps und 52 Draw-Calls drinnen gegen 15,3 fps und 437 draußen.

Abweichung vom Prompt: die Räume liegen nicht bei `y = 2000`, sondern seitlich
neben der Welt — die Kollisionsabfrage ist zweidimensional, Höhe trennt also
nichts. Die Außenwelt wird nicht auf `visible = false` gesetzt, sondern durch
`cam.far = 70` aus dem Frustum geworfen; das ist billiger und ergibt dasselbe
Bild.

---

## 16. Realismus-Pass · ERLEDIGT

Umgesetzt am 17.12.2026, alle dreizehn Punkte aus Abschnitt 12:

1. Räder als eigene `InstancedMesh`, drehen mit der Geschwindigkeit, Vorderräder
   lenken ein — ein Draw-Call für alle Fahrzeuge statt vier je Auto.
2. Federung über eine eigene Karosseriegruppe: Nicken beim Beschleunigen und
   Bremsen, Rollen in Kurven.
3. `c.hp` je Fahrzeug, Schaden nach Differenzgeschwindigkeit, Rauch ab 50 %,
   Feuer ab 20 %, Explosion mit Flächenschaden bei 0, Lack dunkelt ab,
   Scheinwerfer gehen aus.
4. Masse aus dem Hüllvolumen, Impulserhaltung mit Stoßziffer, Schaden nach
   Massenverhältnis.
5. Tank in Litern mit Verbrauchsformel; `kmFaktor` skaliert die Reichweite auf
   die Stadtgröße (rund 17 km Vollgas statt 2 km).
6. Sechs Gänge mit Drehzahl, Schaltpunkten, Zugkraftunterbrechung und
   Motorbremse; Gang in der HUD, Drehzahl im Motorklang.
7. Schwerkraft 9,81 m/s² mit stärkerem Fallen; Sprunghöhe 2,11 m vorher,
   2,06 m nachher.
8. Fallschaden ab 4 m, tödlich ab 15 m, auch für Fahrzeuge.
9. Passanten mit eigenen Zielen, Ausweichen vor Fahrzeugen, Panik mit Schreien,
   Warten an roten Ampeln.
10. Ampeln an 25 Kreuzungen, Lampen als `InstancedMesh`; die Verkehrs-KI hält.
11. Ton komplett aus WebAudio-Oszillatoren, Master-Regler auf `M`, Start erst
    nach der ersten Eingabe.
12. Geschosse mit Flugzeit und Fallkurve für Bazooka und Scharfschützengewehr.
13. Straßensperren und Hubschrauber kamen schon mit dem Polizeisystem (Stufe 3
    bzw. 4, der Prompt verlangte 4 bzw. 5).

Alle Zahlen stehen im Objekt `CFG` am Dateianfang. Kosten im Software-Renderer:
1,9 % Bildrate (19,2 → 18,8 fps), mit 46 Autos im Bild sogar weniger Draw-Calls
als vorher (379 statt 467).

Bewusst unrealistisch geblieben: Panzer, Düsenjet, Monstertruck, Goldbrezeln und
die Cheatcodes.

---

## 13. Feature J — Modellautos, Sportwagen und Festnahme  ·  ERLEDIGT

1. **Drei Polizeimodelle** (`modelle/streifenwagen.glb`, `polizei_suv.glb`,
   `sheriff_suv.glb`) werden mit einem eigenen, rund 40 Zeilen langen GLB-Leser
   (`glbLesen`, `glbAcc`, `glbBauen`, `glbTyp`) eingelesen — kein zweiter
   Loader, kein zweites CDN. Start 0,9 s nach dem Laden, nacheinander, im
   Hintergrund; schlägt es fehl, bleibt die gebaute Karosserie.
2. Je Fahrzeug werden rund 190 Netze nach Materialart zu sechs Netzen
   verschmolzen. Blaulicht rot und blau bleiben getrennt und hängen in `c.lb`,
   damit die vorhandene Blinkfolge die echte Lichtleiste ansteuert.
3. Räder werden an den Knotennamen (`Reifen`, `Felge`, `Radkappe`, `bremse`)
   herausgetrennt und über einen eigenen Radsatz instanziert. `RADSETS` hält
   beliebig viele Radsätze, ein Typ wählt seinen über `t._rs`, ein Radplan-Eintrag
   kann über die Felder 5 und 6 Breite und Durchmesser skalieren.
4. Innenraum wird nicht eingelesen, feine Zierteile liegen in einem eigenen Netz
   und werden nur bis 46 m gezeichnet; auf Mobilgeräten (`LOW`) ganz weggelassen.
   37 000 Dreiecke je Wagen am Rechner, 25 000 mobil.
5. **Cuneo V12**: Sportwagen im Autohaus (12 000 €), Karosserie aus einem
   gelofteten Längsprofil mit Superellipsen-Querschnitten, zwei Materialzonen aus
   einem Netz, Kabine als eigene Lofts, Zierlinien als Röhren, eigene Breitreifen.
   4,8 m lang, 1 620 kg, 82 m/s, rund 6 500 Dreiecke.
6. **Festnahme**: Wer in den letzten 1,6 s angegriffen hat, wird nicht
   festgenommen (`kampfT`). Nach „Hände hoch!" reißt viermal Leertaste los
   (`wehren()`), das kostet einen Fahndungsstern mehr.
7. **Keine leeren Streifenwagen**: sichtbare Besatzung hinter den Scheiben
   (`sitzen`), nach dem Aussteigen bleibt der Wagen stehen (`ausgestiegen`,
   `c.leer`) und fährt auch nach Einsatzende nicht mehr fahrerlos heim. Die
   aufklappenden Türblätter sind entfallen.

Offen bleibt damit nur noch Abschnitt 4, die riesige Karte „Riesieg".
