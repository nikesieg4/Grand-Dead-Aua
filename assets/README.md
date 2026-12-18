# Grand Dead Aua – 3D-Assets

Alle Modelle werden prozedural mit three.js erzeugt. Jede Textur (Putz, Tonziegel,
Holz, Beton, Pflaster, Rasen, Bruchstein, Palmblätter, Poolmosaik, Schilder …) wird im
Generator selbst gemalt, mit passender Normal-Map. Fremde Bilddateien gibt es nicht.

| Datei | Inhalt |
|---|---|
| `models/house_la.glb` | Einfamilienhaus in Los Angeles (Spanish Colonial Revival), 2 Stockwerke, Doppelgarage |
| `models/gated_community.glb` | Erhöhte, bewachte Wohnanlage **Aua Heights** mit 6 unterschiedlichen Villen |
| `previews/*.jpg` | Vorschaubilder |
| `viewer.html` | Viewer mit Ebenen, Türen, Toren und Tag/Nacht |
| `generators/` | Quellcode der Generatoren (`kit.js`, `textures.js`, `house_la.js`, `community.js`) |

**Ansehen:**
[Haus](https://nikesieg4.github.io/Grand-Dead-Aua/assets/viewer.html) ·
[Wohnanlage](https://nikesieg4.github.io/Grand-Dead-Aua/assets/viewer.html?src=models/gated_community.glb)

## Haus (`house_la.glb`)

- Hauptbau 12 × 10 m, Traufe 6,7 m; Eingangsturm 8 m mit Walmdach; Garage 6,4 × 7,6 m
- Wände mit echten Öffnungen und tiefen Laibungen, Stahlsprossenfenster, Bogenfenster,
  Gitter aus Schmiedeeisen, Fliesen-Fensterbänke, Gurtgesims, Sockel
- Mönch-Nonne-Tonziegeldach mit First- und Gratziegeln, sichtbaren Sparrenköpfen und Holzuntersicht
- Balkon mit Holzkonsolen, Kamin mit Ziegelhaube, Tonrohr-Lüftung, Hausnummer als Talavera-Fliese
- Bewegliche Teile als eigene Knoten: `FrontDoor`, `GarageDoor` (Kipptor), `GarageSideDoor`
- Innenraum (Böden, Decken, Wände, Treppe, Möbel, Deckenleuchten), sichtbar durch die Fenster
- Grundstück 25 × 31 m: Pool, Pergola, Terrasse, Gartenmauer mit Tor, Einfahrt, Briefkasten,
  Basketballkorb, Mülltonnen, Klimagerät, Washingtonia- und Königspalmen, Zitronenbaum, Zypressen

Koordinaten: Meter, Y oben, Eingang zeigt nach +Z. Gruppen: `House`, `Interior`, `Site`,
`Props`, `Vegetation`, `Street` (Gehweg + Fahrbahn, für das Spiel abschaltbar).

## Wohnanlage (`gated_community.glb`)

- Plateau 112 × 80 m, **4 m über dem Gelände**, Bruchstein-Stützmauern mit Strebepfeilern
- Rampe (12,5 %) mit Natursteinwangen und Laternen, Monumentmauern mit Schild „AUA HEIGHTS“
- Torhaus mit Rundumverglasung, zwei Schranken (`BarrierIn`, `BarrierOut`), schmiedeeiserne
  Flügeltore (`GateIn_L/R`, `GateOut_L/R`, `GatePedestrianN/S`)
- Umfassungsmauer mit Pfeilern, Boulevard mit Palmenallee und Straßenlaternen
- Wendehammer mit zweistufigem Brunnen, Tennisplatz mit Zaun, Park mit Rundweg und Bänken
- Sechs Villen, jede anders:

| Nr. | Gartenstil | Besonderheiten |
|---|---|---|
| 101 | Rasen | Original-Variante |
| 102 | Mediterran | Kies, Olivenbäume, Lavendel, Zypressen, Urnen, niedrige Vorgartenmauer, kein Kamin |
| 103 | Wüste | Granitkies, Agaven, Kakteen, Findlinge, gespiegelt, ohne Balkon, Tür petrol |
| 104 | Rasen | Pfirsichputz, gespiegelt, ohne Pergola, anderer Pool |
| 105 | Tropisch | Rosa Putz (Miami-Look), Königspalmen, Bananen, Strelitzien, Bougainvillea, Bahnenpool |
| 106 | Wüste | Weißer Putz, grüne Fensterrahmen, gespiegelt |

Koordinaten: Boulevard entlang X bei z = 0, Einfahrt im Westen. Ebene auf y = 4.
Gruppen: `Community` (mit `CommunityVegetation`), `Houses` (je `House_<Nr>`), `Surroundings`
(Gelände unten, abschaltbar).

## Spieldaten in `extras`

Die Wurzel jedes Modells trägt in `userData` (glTF `extras`):

- `colliders`: Liste von Boxen `{ name, min: [x,y,z], max: [x,y,z] }` in Modellkoordinaten
  (Häuser, Garagen, Mauern, Torhaus, Brunnen …). `ground: true` = begehbare Ebene,
  `ramp` = Start-/Endpunkt der Rampe, `water: true` = Pool.
- `anchors`: Spawn-Punkte, Haustüren, Garagentore, Tor, Brunnen
- `houses` (Wohnanlage): Nummer, Gartenstil, Haustür, Garagentor und Auto-Spawn je Villa

## Im Spiel laden (three.js r128)

Die GLB-Dateien sind mit Meshopt komprimiert:

```html
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/meshopt_decoder.js"></script>
<script>
new THREE.GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('assets/models/gated_community.glb', g => {
  g.scene.position.set(x, 0, z);
  scene.add(g.scene);
  const cols = g.scene.userData.colliders;
});
</script>
```

## Neu erzeugen

```bash
cd tools/asset-export && npm install
```

```bash
node export.mjs house_la
```

```bash
node export.mjs gated_community
```

Das Skript startet Chromium über Playwright, baut das Modell aus `generators/`, exportiert
die GLB, komprimiert sie und rendert die Vorschaubilder. Die Varianten der Villen stehen
in `generators/community.js` (`HOUSES`), die Optionen des Hauses in `generators/house_la.js`
(`DEFAULTS`).
