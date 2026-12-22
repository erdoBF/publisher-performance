# publisher-performance

Automatisierte Auswertung des Airtable **Publisher-Kalenders** für die Publisher **FOCUS** und **CHIP Store**, mit wöchentlichem Performance-Rückblick und kumulativer Gesamtauswertung ab **28.11.2026**.

Dieses Repository ist die **Source of Truth für den KI-Agenten**: welche Felder gelesen werden dürfen, welche Publisher erlaubt sind, wohin geschrieben werden darf — und was **nie** überschrieben werden darf.

## Ziel

1. Aktuelle Deal-/Newsletter-Performance aus Airtable lesen  
2. Kennzahlen normalisieren und auswerten  
3. Dashboard aktualisieren (Woche + Gesamt)  
4. Ergebnisse fortlaufend speichern (primär Airtable-Snapshots; SharePoint-Excel optional später)

## Scope (verbindlich)

| Thema | Regel |
| --- | --- |
| Publisher | Nur `FOCUS` und `CHIP Store` |
| Newsletter | `Position = Newsletter` zählt zum CHIP-Store-Kanal |
| Datenstart | `2026-11-28` (Europe/Berlin) |
| Wochenfenster | ISO-Kalenderwoche, Montag–Sonntag, Europe/Berlin |
| Schedule | Donnerstag 23:50 **oder** Freitag 00:00 Europe/Berlin |
| Quelltabelle | **read-only** für KPI-Felder |
| Write-Ziel | nur freigegebene Snapshot-/Dashboard-Tabellen |

Andere Publisher (`CHIP`, `InFranken`, `N-TV`, `Stern`, `RTL`, …) werden **ignoriert**.

## Airtable-Quelle

| Ressource | Wert |
| --- | --- |
| Base | [CHIP Store](https://airtable.com/appJ91djfsG30c5IZ) (`appJ91djfsG30c5IZ`) |
| Tabelle | [Publisher-Kalender](https://airtable.com/appJ91djfsG30c5IZ/tblguLf8E6GnSwUnu) (`tblguLf8E6GnSwUnu`) |

Maschinenlesbare IDs und Feld-Mapping: [`config/source-of-truth.json`](config/source-of-truth.json), [`schemas/field-map.json`](schemas/field-map.json).  
Agent-Regeln: [`AGENTS.md`](AGENTS.md).

## Dashboard-Aufbau

### A. Wöchentlicher Performance-Rückblick

Alle Produkte/Placements der **abgeschlossenen** Kalenderwoche:

- Produkt  
- Publisher / Position  
- eTKP (FOCUS) bzw. Öffnungsrate (CHIP Store / Newsletter)  
- Sales  
- Gewinn DB2, DB2/h, eTKP-Performance  
- optional Filter nach Publisher  

### B. Gesamtauswertung seit 28.11.2026

- Summe Sales  
- Summe / Ø eTKP-Performance (wo berechenbar)  
- Top 5 Produkte nach kumulierten Sales  
- Sales-Ranking  

## Pipeline (Soll-Architektur)

```
01 Abruf        → Publisher-Kalender (Allowlist-Filter)
02 Normalisieren → Feld-Mapping, Produkt-Alias, KW-Zuordnung
03 Auswerten     → Woche + kumuliert + Top 5
04 Schreiben     → Snapshots append-only (+ Dashboard-View)
```

Details: [`docs/architecture.md`](docs/architecture.md).

## Feld-Semantik (Kurz)

| Publisher / Kanal | Reichweiten-Metrik | Kern-KPIs |
| --- | --- | --- |
| FOCUS | `Ad Impression (über Zeitraum)` | Sales, Marge, Dauer, Gewinn DB2, DB2/h, eTKP, eTKP-Performance |
| CHIP Store / Position Newsletter | `Öffnungsrate Newsletter` | Sales, Marge, DB2; eTKP nur wenn Impressions vorhanden |

eTKP-Performance kommt aus der **Airtable-Formel** (nicht neu berechnen):

- ≥ 1,20 → Grün  
- ≥ 0,80 → Gelb  
- &lt; 0,80 → Rot  
- leer → Keine Daten  

## Safety: Was die KI nicht tun darf

1. **Keine Updates** auf Quellfeldern `Sales`, `Marge pro Produkt`, `Ad Impression…`, `Öffnungsrate Newsletter`, `Dauer in Stunden`  
2. **Keine Writes** außerhalb der in `config/source-of-truth.json` freigegebenen Tabellen  
3. **Keine Publisher** außerhalb der Allowlist in Aggregationen  
4. **Keine Daten vor** `data_start`  
5. Vor jedem Write: Dry-run / Diff-Log (`run_id`, Anzahl Creates, 0 Updates auf Quelle)

Siehe [`AGENTS.md`](AGENTS.md).

## Repo-Struktur

```
AGENTS.md                 # harte Regeln für KI-Agenten
README.md                 # dieses Dokument
config/
  source-of-truth.json    # Base/Table/Choice-IDs, Schedule, Write-Policy
schemas/
  field-map.json          # Feld-Semantik & Read/Write-Flags
  snapshot-table.md       # Soll-Schema der Snapshot-Tabelle
docs/
  architecture.md         # Pipeline, Dashboard, Schedule
src/
  lib/                    # Filter, Normalisierung, Aggregation (Stubs)
  pipeline/               # Orchestrierung der 4 Schritte (Stubs)
```

## Status

| Baustein | Status |
| --- | --- |
| Feldvertrag / Guardrails | vorhanden |
| Pipeline-Stubs | vorhanden |
| Snapshot-Tabelle in Airtable | noch anzulegen |
| Live-Cron / Agent-Lauf | noch nicht angebunden |
| SharePoint-Excel | bewusst zurückgestellt |

## Nächster Schritt

1. Airtable-Tabelle `Publisher-Performance-Snapshots` laut [`schemas/snapshot-table.md`](schemas/snapshot-table.md) anlegen  
2. `write_targets` in `config/source-of-truth.json` mit der neuen `tableId` befüllen  
3. Pipeline von Dry-run auf Append-only Writes umstellen  
4. Dashboard-Views (Woche / Gesamt / Top 5) auf Snapshots legen  
