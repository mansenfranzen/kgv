# Hinweise für Coding-Agenten

## Auftrag und Grenzen

Astro erzeugt statische Vereinsseiten. Die drei `design/*`-Branches sind
alternative Entwürfe, kein gemeinsamer Feature-Stack. `main` ist die
gemeinsame Inhaltsbasis. Nicht ungefragt einen Entwurf zum Gewinner
machen oder die Designs zusammenführen.

Die öffentliche Pages-Vorschau ist freigegeben: [`pages.yml`](./.github/workflows/pages.yml)
veröffentlicht die drei Entwürfe unter `/kgv/<entwurf>/` und die
[Übersicht](./.github/pages/index.html) unter `/kgv/`. `build.yml` liefert
nur Artefakte. Routen, Pages-Konfiguration oder Domain nicht ohne
Zustimmung verändern. Alles im Build ist öffentlich.

## Informationsarchitektur

Priorität: Mitglieder und Pächter, Garteninteressierte, Öffentlichkeit.
Fünf Hauptthemen mit maximal einer weiteren Inhaltsebene. „Erkennen
statt suchen“: klare Beschriftungen, wenig Ablenkung, große Bedienelemente.
Gemeinschaft, Naturnähe, Offenheit und verständliche Sprache bewahren.

Inhalte stehen in [`src/content/`](./src/content/), nicht verstreut in
Templates. Das [Schema](./src/content.config.ts) validiert Frontmatter.
Die [dynamische Route](./src/pages/[...id].astro) erzeugt Inhaltsseiten und
Inhaltsverzeichnisse. Keine neuen Inhalte oder Originaldokumente erfinden.
Unbekannte Angaben sichtbar kennzeichnen; Downloads nur bei vorhandenen,
freigegebenen Dateien. Keine Bewerbungsliste oder internen Veranstaltungen.

## Implementierung

- Bestehende Astro-Komponenten und CSS verwenden, keine UI-Bibliothek nötig.
- TypeScript strikt, keine `any`-Casts. Astro-spezifische Konfiguration
  statt eigenständigem `tsc`-Build.
- Template-URLs über `url()` aus [`src/lib/site.ts`](./src/lib/site.ts).
  Markdown-Links relativ zur finalen Route einschließlich trailing slash.
- Bilder über `astro:assets`, mit korrekten Alternativtexten und Maßen.
  Keine erkennbaren Personen ohne ausdrückliche Veröffentlichungsfreigabe.
  Für die Kinderfotos aus `material/images/` liegt sie vor (siehe README).
- Kein Tracking, keine externen Fonts, keine clientseitige Datenerfassung.
- Native Navigation und `<details>` funktionieren ohne JavaScript.
- Gemeinsame Styles in `base.css`, Design-Änderungen in `design.css`
  (CSS-Layer `design`) und der Startseite. Mobile Darstellung mitprüfen.
- Unbeteiligte Änderungen unter `.devcontainer/`, `material/`, `prompts/`
  nicht stagen. Insbesondere keine Umfrage-Rohdaten veröffentlichen.

## Prüfen und liefern

```sh
npm ci
npm run check
npm run build
npx playwright install chromium
npm test
```

Nach Links, Navigation und Layoutänderungen Tests ausführen. Zusätzlich
mit `ASTRO_BASE=/kgv/ npm run build` den Repository-Unterpfad prüfen.
Vor Browser-Tests eigene Preview-Instanzen beenden; Astro erlaubt nur eine
pro Projekt, unabhängig vom Port. Keine fremden Prozesse beenden.
Alle betroffenen Design-Branches berücksichtigen. Tests nicht abschwächen,
um einen fehlerhaften Entwurf erfolgreich erscheinen zu lassen.

Wesentliche Schritte separat und nachvollziehbar committen.
GitHub-Interaktionen über `gh`. Vor Abschluss relevante Actions prüfen
und Links zu den herunterladbaren Artefakten und der Pages-Vorschau nennen.
