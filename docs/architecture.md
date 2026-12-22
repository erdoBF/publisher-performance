# Architektur — Publisher Performance Agent

## Überblick

```
Airtable Publisher-Kalender (read-only KPIs)
        │
        ▼
  [1] Abruf + Allowlist-Filter (FOCUS | CHIP Store)
        │
        ▼
  [2] Normalisieren (Feld-Map, Produkt-Alias, KW, Kanal)
        │
        ▼
  [3] Auswerten
        ├── A) Wöchentlicher Rückblick (abgeschlossene ISO-KW)
        └── B) Gesamt seit 2026-11-28 + Top 5 Sales
        │
        ▼
  [4] Persistenz
        ├── Airtable Snapshots (append-only)  ← primär
        └── SharePoint Excel                  ← später / optional
        │
        ▼
     Dashboard (Woche | Gesamt | Filter Publisher)
```

## Schedule

| Option | Zeit | Zeitzone |
| --- | --- | --- |
| Primär | Donnerstag 23:50 | Europe/Berlin |
| Alternative | Freitag 00:00 | Europe/Berlin |

Der Lauf wertet die **gerade abgeschlossene** ISO-Kalenderwoche aus (Mo–So). Freitag 00:00 und Donnerstag 23:50 zielen auf dieselbe abgeschlossene Woche, wenn Do 23:50 nach Wochenende der laufenden KW liegt — konkret: nach Sonntag 24:00 der Ziel-KW. Empfehlung: **Donnerstag 23:50** als festen Trigger, KW = aktuelle ISO-KW − 1.

## Dashboard

### A — Woche

Tabelle je Placement/Produkt:

Produkt | Publisher | Position | Reach (Ad-Impressions oder Öffnungsrate) | eTKP | Sales | DB2 | Performance

Optional: Publisher-Filter (FOCUS / CHIP Store / beide).

### B — Gesamt seit 28.11.2026

- KPI-Karten: Sales gesamt, DB2 gesamt, Ø eTKP  
- Top 5 Bar/Ranking nach Sales  
- Sales-Ranking aller Produkte  

## Warum Snapshots statt Excel zuerst

- Airtable ist bereits Source of Operational Truth  
- Append-only History ohne Datei-Locks  
- Dashboard-Views ohne SharePoint-Credentials  
- Excel/SharePoint kann später aus denselben Snapshots exportiert werden  

## Guardrails

Siehe `AGENTS.md` und `config/source-of-truth.json`. Kernprinzip: **lesen aus Kalender, schreiben nur in Snapshots**.  
