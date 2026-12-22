# Soll-Schema: Publisher-Performance-Snapshots

Neue Airtable-Tabelle (noch nicht angelegt). Der Agent schreibt **nur hierher**, append-only.

## Zweck

- Jeden Wochenlauf unveränderlich protokollieren  
- Dashboard-Views (Woche / Gesamt / Top 5) speisen  
- Quellkalender unverändert lassen  

## Felder

| Feld | Typ | Pflicht | Beschreibung |
| --- | --- | --- | --- |
| Snapshot Key | single line text (primary) | ja | z. B. `{run_id}:{source_record_id}` |
| Run ID | single line text | ja | UUID/ISO-Timestamp des Laufs |
| Run At | date/time | ja | Europe/Berlin |
| ISO Week | number | ja | z. B. 51 |
| ISO Year | number | ja | z. B. 2026 |
| Week Start | date | ja | Montag der KW |
| Week End | date | ja | Sonntag der KW |
| Scope | single select | ja | `weekly` \| `cumulative_rollup` (optional) |
| Source Record ID | single line text | ja | `rec…` aus Publisher-Kalender |
| Werbemaßnahme | single line text | nein | Kopie zur Lesbarkeit |
| Produkt | single line text | ja | normalisierter Name |
| Publisher | single select | ja | `FOCUS` \| `CHIP Store` |
| Position | single line text | nein | Deal-Position / Newsletter |
| Channel | single select | ja | `teaser` \| `newsletter` |
| Startdatum Quelle | date | ja | Original-Startdatum |
| Ad Impressions | number | nein | nur FOCUS/teaser |
| Öffnungsrate | number | nein | nur newsletter |
| Sales | number | nein | Stück |
| Marge pro Produkt | currency € | nein | |
| Dauer (Sekunden) | number | nein | Rohwert aus Duration-Feld |
| Gewinn DB2 | currency € | nein | aus Formel gelesen |
| DB2 Pro Stunde | currency € | nein | aus Formel gelesen |
| eTKP | currency € | nein | aus Formel gelesen |
| eTKP-Performance | single line text | nein | Grün/Gelb/Rot/Keine Daten |

## Regeln

1. **Append-only** — bestehende Snapshot-Rows nicht überschreiben.  
2. Pro Lauf und `source_record_id` höchstens eine Row (idempotent über Snapshot Key).  
3. Keine Linked-Record-Writes zurück in den Publisher-Kalender nötig.  
4. Nach dem Anlegen: `table_id` in `config/source-of-truth.json` setzen und `write_targets.airtable_snapshots.enabled = true`.  
