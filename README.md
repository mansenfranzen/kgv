# Kleingartenverein Heidelberg-Kirchheim

Statische Astro-Website mit gemeinsamen Markdown-Inhalten und fünf
Gestaltungsentwürfen. **Nur zur Abstimmung, noch kein offizieller
Vereinsauftritt.** Öffentliche Vorschau aller Entwürfe:
<https://mansenfranzen.github.io/kgv/>

**Aktueller Entwurf: Schlicht.** Ein zurückhaltender Auftritt mit viel
Weißraum und nur einer Akzentfarbe, einem tiefen Grün. Große, leichte
Überschriften in serifenloser Schrift, eine schmale Beschriftungsspalte
links und feine Linien statt Kästen halten die Seiten ruhig. Die Themen
stehen als einfache Liste, Motto und doppelter Kontaktlink im Kopf entfallen,
und die Schaltflächen sind dunkel und eckig.

## Die fünf Entwürfe

| Branch | Ansatz | Schwerpunkt |
| --- | --- | --- |
| `design/gartenzeit` | Gartenzeit | Ruhiges Grün, warme Papierflächen, große Gartenbilder und einladende Themenkarten |
| `design/klar-und-nah` | Klar & nah | Sachliches Serviceportal, blaue Akzente, große direkte Wege für Mitglieder |
| `design/sonnenbeet` | Sonnenbeet | Verspielt und warm: Sonnengelb, Tonrot und Moosgrün, runde Formen, Wellenkanten und bunte Themenkarten |
| `design/schlicht` | Schlicht | Reduziert und ruhig: viel Weißraum, nur eine Akzentfarbe, feine Linien statt Kästen und Themen als einfache Liste |
| `design/blattwerk` | Blattwerk | Ganz Natur: Blätter, Ranken und Blüten, Herbarium-Etiketten statt Kästen, ein Rankbogen ums Titelbild und eine Wiese am Seitenende |

`main` enthält die gemeinsame, bewusst schlichte Inhalts- und Technikbasis.
Alle Entwürfe bieten dieselben Themen und Inhalte. Zum Vergleichen den
gewünschten Branch wählen, nicht alle Design-Branches zusammenführen.

Die [Logoauswahl](./entwuerfe/logos/README.md) zeigt fünf Vorschläge je
Design für Gartenzeit, Klar & nah und Sonnenbeet. Zu sehen sind sie auf der
Übersichtsseite der Vorschau, nicht in den Entwürfen selbst.

## Lokal ansehen

Voraussetzungen: Node.js ab 22.23.4 (empfohlen: Node 24), npm und Git.

```sh
git switch design/gartenzeit
npm ci
npm run dev
```

Danach <http://127.0.0.1:4321/> öffnen. Im VS-Code-Dev-Container
unter **Ports** die lokale Adresse des Astro-Ports öffnen. Falls 4321
bereits belegt ist, den von Astro im Terminal genannten Port weiterleiten.
Beenden mit `Strg+C`.
Beim Branchwechsel den Server beenden und neu starten; bei geändertem
Lockfile erneut `npm ci` ausführen.

```sh
npm run check
npm run build
npm run preview
```

`check` prüft Astro und TypeScript, `build` erzeugt die fertigen Seiten in
[`dist/`](./dist/), `preview` zeigt genau diesen Build.
Astro übernimmt die TypeScript-Konfiguration und die Bildoptimierung.

## GitHub Actions: herunterladen und anzeigen

Der Workflow [Website-Artefakte](./.github/workflows/build.yml) läuft bei
Pushes auf `main` und `design/**`, bei Pull Requests sowie manuell. Er
prüft Typen, baut die Website und testet Navigation, Links, Bilder,
mobile Darstellung und ausgewählte Barrierefreiheitsregeln.

1. Auf GitHub **Actions → Website-Artefakte** öffnen.
2. Den erfolgreichen Lauf des gewünschten Branches auswählen.
3. Unter **Artifacts** `website-design-gartenzeit` (bzw. die andere
   Variante) herunterladen.
4. Das ZIP in einen leeren Ordner `preview` entpacken.
5. Mit installiertem **Python 3** einen lokalen Webserver starten:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory preview
```

<http://localhost:8080> öffnen. **Nicht `index.html` per Doppelklick
öffnen**: interne Links benötigen einen HTTP-Server. Mit `Strg+C` beenden.

**Ohne Python:** Wenn Sie dieses Repository bereits lokal haben und
`npm ci` ausgeführt haben, können Sie den entpackten Ordner mit dem
vorhandenen Astro-Server anzeigen. Aus dem Repository-Verzeichnis:

```sh
npm run preview -- --outDir ./preview --host 127.0.0.1
```

Danach <http://localhost:4321> öffnen. Es werden die heruntergeladenen
Dateien angezeigt, nicht neu gebaut. Für einen anderen Speicherort den
Pfad hinter `--outDir` anpassen.

Dasselbe mit der bereits angemeldeten GitHub CLI:

```sh
gh workflow run build.yml --ref design/gartenzeit
gh run list --workflow build.yml --branch design/gartenzeit --limit 5
gh run download RUN_ID --name website-design-gartenzeit --dir preview
```

`RUN_ID` durch die Nummer des erfolgreichen Laufs ersetzen. Für jede
Variante einen eigenen leeren Download-Ordner verwenden. Anmeldung und
Leserechte sind zum Artefakt-Download erforderlich. Artefakte bleiben
30 Tage verfügbar; danach den Workflow erneut ausführen.

### Unterpfad-Build

Zusätzlich entsteht je Lauf ein Artefakt `pages-…`. Dessen URLs verwenden
den Repository-Unterpfad `/kgv/`; beim Fork den neuen Repository-Namen.
Dieser Workflow veröffentlicht selbst nichts.

Den Unterpfad-Build lokal prüfen:

```sh
ASTRO_BASE=/kgv/ ASTRO_SITE=https://mansenfranzen.github.io npm run build
ASTRO_BASE=/kgv/ npm test
ASTRO_BASE=/kgv/ npm run preview
```

Dann <http://localhost:4321/kgv/> öffnen.

## Öffentliche Vorschau auf GitHub Pages

Die Vorschau ist freigegeben und öffentlich erreichbar:

| Seite | Adresse |
| --- | --- |
| Übersicht | <https://mansenfranzen.github.io/kgv/> |
| Gartenzeit | <https://mansenfranzen.github.io/kgv/gartenzeit/> |
| Klar & nah | <https://mansenfranzen.github.io/kgv/klar-und-nah/> |
| Sonnenbeet | <https://mansenfranzen.github.io/kgv/sonnenbeet/> |
| Schlicht | <https://mansenfranzen.github.io/kgv/schlicht/> |
| Blattwerk | <https://mansenfranzen.github.io/kgv/blattwerk/> |

Der Workflow [GitHub Pages](./.github/workflows/pages.yml) startet nach
jedem erfolgreichen Push-Lauf von **Website-Artefakte** auf `main` oder
`design/**` sowie manuell. Er verwendet immer den Workflow und die
[Übersichtsseite](./.github/pages/index.html) von `main`, baut den aktuellen
Stand aller Design-Branches aus der Matrix mit eigenem Unterpfad
(`ASTRO_BASE=/kgv/<entwurf>/`), führt `check` und alle Tests aus und
veröffentlicht nur, wenn alle Entwürfe bestehen. Sonst bleibt die
vorherige Veröffentlichung online.

```sh
gh workflow run pages.yml --ref main
gh run list --workflow pages.yml --limit 5
```

Einen Entwurf lokal wie auf Pages prüfen, zum Beispiel Sonnenbeet:

```sh
ASTRO_BASE=/kgv/sonnenbeet/ npm run build
ASTRO_BASE=/kgv/sonnenbeet/ npm test
```

Neue oder umbenannte Design-Branches in der Matrix von `pages.yml` und in
der Übersichtsseite ergänzen. Alles im Build ist öffentlich; `noindex` ist
kein Zugriffsschutz. Bildrechte und fiktive Beispiele vor einem
offiziellen Start klären (siehe unten).

## Inhalte bearbeiten

- Startseite: [`src/content/start/start.md`](./src/content/start/start.md).
- Titelgalerie: Dort unter `titleImages` Bildpfad, Alternativtext und
  Bildunterschrift pflegen. Das erste Bild bleibt stehen, bis jemand
  einen der weißen Punkte am unteren Bildrand wählt. Ein Klick wechselt
  das Bild, ohne zu scrollen oder den Tastaturfokus zu versetzen. Die
  Auswahl mit Tab und Pfeiltasten funktioniert auch ohne JavaScript.
- Themenseiten: [`src/content/seiten/`](./src/content/seiten/).
- Beiträge für **Neues & Termine** in [`src/content/seiten/termine/`](./src/content/seiten/termine/)
  als Markdown-Unterseiten mit `parent: termine` anlegen. `title` und
  `description` ergeben Überschrift und Teaser; `post.author` und
  `post.date` (Text im Format `JJJJ-MM-TT`) stehen auf Übersicht und
  Leseseite. `post.pinned: true` hält den Bildbeitrag ganz oben; die übrigen
  Beiträge folgen nach Datum. Bei einem Beitrag mit `gallery` erscheint das
  erste Bild als Vorschau, die ganze Galerie auf der Leseseite. „Nächste
  Termine“ und Kalender nutzen dieselbe linke Spalte wie das Inhaltsverzeichnis
  der anderen Themenseiten. Auf Mobilgeräten stehen sie über den Beiträgen.
- Bilder: [`src/assets/`](./src/assets/); Fotos im Fließtext mit der
  Markdown-Bildsyntax, aussagekräftigem Alternativtext und einem zur
  Markdown-Datei relativen Bildpfad einbinden. Astro optimiert sie beim Build.
- Fotogalerien: Frontmatter-Feld `gallery` einer Themenseite mit `title`
  und `images` (`src`, `alt`, `caption`). Die Galerie steht am Seitenende
  und erscheint im Inhaltsverzeichnis.
- Reihenfolge und Kacheln: Frontmatter-Felder `order`, `navTitle`, `icon`
  und `audience` der fünf Hauptseiten.
- Unterseiten: `parent` verweist auf das Hauptthema, z. B. `verein`
  für die Dokumentenübersicht; maximal eine Ebene unter dem Thema.
- Inhaltsverzeichnis: automatisch aus den `##`-Überschriften.

Links im Markdown sind **relativ zur erzeugten Seiten-URL mit
abschließendem Slash**. Beispiel: Auf `/verein/` führt `./formulare/`
zur Dokumentenliste, dort führt `#kosten-und-zahlungen` zum Kostenabschnitt. Dadurch
funktionieren auch GitHub-Pages-Unterpfade. Nach Link- oder
Überschriftsänderungen die Tests ausführen.

Nur drei Bereiche enthalten ausdrücklich fiktive Beispiele:

- Der [Demokalender](./src/content/seiten/termine.md) zeigt Termine ab
  der aktuellen Ortszeit in Heidelberg für die nächsten zwei Jahre. Nur
  die ersten drei stehen in der Terminspalte über dem Kalender, neben den
  aktuellen Beiträgen. Die lokal gebündelte
  [FullCalendar-Monatsansicht](https://fullcalendar.io/) lässt sich auch durch
  leere Monate blättern; ein Klick auf einen Termin zeigt Uhrzeit und
  Treffpunkt. Ohne JavaScript sind die Termine als chronologische Liste
  zum Stand des Builds lesbar. Unter `calendar.events` Datum (`JJJJ-MM-TT`)
  und Uhrzeit (`HH:MM`) als Text eintragen.
- Die Unterseite [Formulare und Unterlagen](./src/content/seiten/verein/formulare.md)
  bündelt die Dokumente nach Nutzergruppe und enthält die Kosteninformationen. Vorhandene
  [TXT-Muster](./public/muster/) bleiben auch nach dem Herunterladen als
  Beispiele erkennbar; fehlende Originale erhalten keinen Downloadlink.
- Die [Vereinsseite](./src/content/seiten/verein.md) enthält unter
  `team.members` erfundene Rollenprofile mit Ich-Text und einem eigens
  [gezeichneten Porträt](./src/assets/muster/), keine echten Kontaktdaten.

Vor einem offiziellen Start diese Beispiele entfernen oder durch
freigegebene Inhalte ersetzen. Es gibt keine erfundenen Kostenbeträge
oder freien Gärten. Die Vorschau nimmt keine Anträge oder Personendaten entgegen.

### Redaktionelle Entscheidungen und offene Freigaben

Die bereitgestellten Vorschläge und das Stimmungsbild aus zwei
Rückmeldungen sind die Grundlage, kein formaler Vorstandsbeschluss:

- Mitglieder zuerst, danach Garteninteressierte und Öffentlichkeit.
- „Erkennen statt suchen“: fünf verständliche Themen, direkte Links,
  große Ziele, einfache Sprache, kein verschachteltes Menü.
- Gemeinschaft und Naturnähe; freundlich, ruhig und nicht überladen.
- Ablaufhinweise und klar gekennzeichnete Musterdownloads, keine erfundenen Originale.
- Keine Liste freier Gärten und keine internen Kolonieveranstaltungen.
- Der Kassenhinweis zum 1. Dezember ist als noch zu bestätigende
  Information gekennzeichnet; Beträge und konkrete FED-Leistungen fehlen.
- Die ursprünglichen Hinweise zu Sichtschutz werden nicht ungeprüft als
  rechtlich verbindliches Verbot oder allgemeines Zutrittsrecht dargestellt.

**Vor einem offiziellen Start fehlen insbesondere:** Kontaktdaten,
rechtlicher Vereinsname und Impressum, passende Datenschutzerklärung,
Bildrechte, Gartenordnung und weitere Originaldokumente, Termine,
Bewerbungsstatus und Vergabeverfahren, Beiträge, Ruhezeiten, Bauvorgaben,
Kündigungsfristen sowie Ausstattung und Mietbedingungen des Vereinsheims.

Die lokalen Quellen unter `material/` und Arbeitsaufträge unter
`prompts/` werden nicht automatisch mitveröffentlicht. Personenbezogene
Umfrage-Rohdaten gehören nicht in den Build. Alle 14 Fotos aus
`material/images/` sind übernommen. Fünf zeigen erkennbare Kinder; laut
Auftraggeber liegt dafür die Einwilligung der Sorgeberechtigten zur
öffentlichen Veröffentlichung vor (Stand 9. Dezember 2026). Wird eine
Einwilligung widerrufen, das Bild aus Frontmatter und `src/assets/`
entfernen und neu veröffentlichen. Weitere Personenfotos nur mit
ausdrücklicher Freigabe aufnehmen.

| Übernommenes Bild | Quelldatei unter `material/images/` | Verwendung |
| --- | --- | --- |
| `garten-fruehling.jpg` | `IMG_20260513_133612.jpg` | Startseite |
| `beete-mai.jpg` | `IMG_20260529_093431.jpg` | Termine |
| `pergola.jpg` | `IMG_20260619_084708.jpg` | Derzeit nicht eingebunden |
| `kornblumen.jpg` | `IMG_20260627_092615.jpg` | Derzeit nicht eingebunden (Kind) |
| `hochbeete-abend.jpg` | `IMG_20260707_202447.jpg` | Mein Garten (im Text) |
| `garten-sommer.jpg` | `IMG_20260721_202801.jpg` | Startseite |
| `fruehstueck-im-garten.jpg` | `IMG_20260815_085142.jpg` | Derzeit nicht eingebunden (Kinder) |
| `kartoffelernte.jpg` | `IMG_20260815_101126.jpg` | Termine |
| `kuerbis-und-puppe.jpg` | `IMG_20260906_113655.jpg` | Garten bekommen (Kind) |
| `kuerbisernte.jpg` | `IMG_20260906_141255.jpg` | Garten bekommen (Kind) |
| `raupen-am-kohl.jpg` | `IMG_20260917_115722.jpg` | Termine |
| `spaten-im-beet.jpg` | `IMG_20260919_180411.jpg` | Bauen im Garten (im Text, Kind) |
| `rankbogen-herbst.jpg` | `IMG_20261009_173900.jpg` | Derzeit nicht eingebunden |
| `garten-herbst.jpg` | `IMG_20261019_144500.jpg` | Startseite |

Die ausgelieferten Bilder enthalten keine EXIF- oder Standortdaten.

## Tests

```sh
npx playwright install chromium
npm run check
npm run build
npm test
```

Die Tests starten und beenden ihren eigenen Preview-Server auf Port 4321.
Ein zuvor für dieses Projekt gestarteter `astro preview` muss beendet
werden, auch wenn er einen anderen Port verwendet: Astro erlaubt nur eine
Preview-Instanz pro Projekt. Port 4321 muss ebenfalls frei sein. Desktop, Mobilgerät
und Bedienung ohne JavaScript werden geprüft. Automatische Axe-Checks
ergänzen die Prüfung, ersetzen aber keinen manuellen
Barrierefreiheitstest. Alle Inhalte bleiben ohne Client-JavaScript lesbar.
Es gibt keine externen Schriften, Tracker oder Cookie-Banner.

## Technik und Zusammenarbeit

- [Astro-Konfiguration](./astro.config.mjs)
- [Inhaltsschema](./src/content.config.ts)
- [Gemeinsame Komponenten](./src/components/)
- [Basisstile](./src/styles/base.css) und
  [branchspezifische Gestaltung](./src/styles/design.css)
- [Hinweise für Agenten](./Agents.md)

Gemeinsame Korrekturen zuerst auf `main` committen und anschließend gezielt
auf die Design-Branches übernehmen. Ganze Design-Branches nicht ineinander
mergen. Keine fremden lokalen Änderungen mitcommitten.
