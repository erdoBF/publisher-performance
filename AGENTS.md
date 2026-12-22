# AGENTS.md — publisher-performance

Gilt für jeden KI-Agenten / Cloud-Agenten / Automatisierungslauf in diesem Repository.

## Auftrag

Performance aus dem Airtable **Publisher-Kalender** auswerten und in freigegebene Snapshot-/Dashboard-Ziele schreiben. Quelldaten schützen.

## Harte Verbote

1. **Niemals** KPI-Felder in der Quelltabelle `Publisher-Kalender` (`tblguLf8E6GnSwUnu`) updaten oder löschen.  
   Verbotene Write-Felder u. a.: `Sales`, `Marge pro Produkt`, `Ad Impression (über Zeitraum)`, `Öffnungsrate Newsletter`, `Dauer in Stunden`, Formelfelder (`Gewinn DB2`, `DB2 Pro Stunde`, `eTKP`, `eTKP-Performance`).
2. **Niemals** Records anderer Publisher als `FOCUS` oder `CHIP Store` in Auswertungen oder Snapshots aufnehmen.
3. **Niemals** Daten mit `Startdatum` vor `2026-11-28` (Europe/Berlin) in die Gesamtauswertung aufnehmen.
4. **Niemals** eigene eTKP-Performance-Schwellen erfinden — Formelwerte aus Airtable verwenden.
5. **Niemals** Secrets, Tokens oder Credentials in Code, Logs oder Commits schreiben.
6. **Niemals** SharePoint/Production writes ausführen, solange `write_targets.sharepoint.enabled` = `false`.

## Erlaubte Writes

Nur Ziele aus `config/source-of-truth.json` → `write_targets`, und nur wenn:

- der Lauf mit `--dry-run` erfolgreich war **oder** der User explizit Writes freigibt  
- Writes **append-only** sind (neue Snapshot-Rows; kein Upsert auf Quellrecords)  
- jede geschriebene Row eine `run_id` und `source_record_id` trägt  

## Pflicht-Lese-Reihenfolge

1. `config/source-of-truth.json`  
2. `schemas/field-map.json`  
3. Airtable-Schema der Quelltabelle (IDs verifizieren)  
4. Records mit Publisher-Allowlist-Filter  

## Publisher-Logik

| Bedingung | Behandlung |
| --- | --- |
| Publisher enthält `FOCUS` | Teaser-Kanal; Reichweite = Ad Impressions |
| Publisher enthält `CHIP Store` | Newsletter-Kanal; Reichweite = Öffnungsrate |
| Position enthält `Newsletter` bei Publisher `CHIP Store` | Newsletter-Kanal; in Wochen- und Gesamtsicht **immer** listen (auch ohne Sales/Öffnungsrate) |
| Publisher `CHIP` (ohne Store) | drop — nicht mit CHIP Store verwechseln |
| Andere Publisher | drop |

Newsletter-Zeilen dürfen in Dashboards nicht weggelassen werden, nur weil KPIs noch leer sind. Reach-Spalte für Newsletter heißt Öffnungsrate, nicht eTKP.

## Wochen- vs. Gesamtauswertung

- **Woche:** abgeschlossene ISO-KW relativ zum Laufzeitpunkt (Europe/Berlin), Mo–So.  
- **Gesamt:** alle erlaubten Records mit `Startdatum >= 2026-11-28`.  
- **Top 5:** nach Summe `Sales`, Produktname normalisiert (`schemas/field-map.json` → `product_aliases`).

## Bei Unsicherheit

Stoppen. Nicht raten. Diff zeigen und auf Bestätigung warten, wenn:

- Field-IDs nicht zum Mapping passen  
- Write-Ziel fehlt / nicht freigeschaltet  
- Aggregation Placements mit und ohne Sales mischen würde ohne Regel  
- Artikel-9-GDPR- oder Personen-Daten betroffen wären (verboten laut Policy)  
