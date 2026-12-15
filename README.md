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
| Leertaste | springen · bremsen · driften · im Jet steigen |
| **R** oder Enter | ein- / aussteigen |
| F / Klick | angreifen, schießen |
| **rechte Maustaste** halten oder **V** | zielen |
| **Tab** halten | Waffenrad (Zeitlupe) |
| **H** | nachladen |
| **G** | Laden betreten (in den farbigen Ringen) |
| I | Inventar |
| 1–6 | Waffe wählen |
| T | Handy mit den Cheatcodes |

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
- **11 Fahrzeugtypen** plus Panzer, Düsenjet, Geländewagen und Armeelaster
- **5 Fahndungsstufen**: Streife → Einsatz-SUV → Sheriff → SWAT-Trupp,
  mit PIT-Manövern, Sichtlinien und Verhaftung
- **12 Goldbrezeln** als Sammelobjekte
- **13 Cheatcodes** — im Handy (T) eintippen oder antippen

## Technik

Eine Datei, ~52 KB, einzige Abhängigkeit ist three.js r128 vom CDN.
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

## Ausbauplan

[PROMPT.md](PROMPT.md) ist ein ausführlicher Arbeitsauftrag für ein weiteres
Coding-Modell: riesige Karte, Waffenmodelle mit Zielen und Munitionszähler,
Waffenrad, begehbare Läden, Wetter mit rutschigen Straßen, Shader und ein
Realismus-Durchgang.
