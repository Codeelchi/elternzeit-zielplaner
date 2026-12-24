# Recherche 30.10.2026 – 4/5 Mutterschutztage (Elterngeld-Anrechnung)

**Status:** Recherche, **keine Fachfreigabe**. Kein Gate wurde geändert (`data/release-gates.json` unverändert); der öffentliche Rechner bleibt **NO-GO**. Nur synthetische Datumsbeispiele.

## Abrufgrenze dieser Sitzung (wichtig)

Am 30.10.2026 waren `www.gesetze-im-internet.de` und `familienportal.de` aus der Recherche-Sitzung **nicht erreichbar** (DNS-Fehler, Host nicht in den erlaubten Netzwerkdomains). Es konnte daher **kein Primärquellentext neu abgerufen oder wörtlich zitiert** werden. Die Websuche lieferte nur Sekundärquellen (Krankenkassen-/Portaltexte, kein Gesetzestext). Primärquellen-Zitate aus dem Stand 22.10.2026 stehen in `FACHQUELLEN-MUTTERSCHUTZ-2026-10-22.md` und wurden hier **nicht erneut verifiziert**. Folgeschritt: Domains freigeben und die Abschnitte "Zu verifizieren" nachziehen.

## Gesichert (nur soweit aus Vorstand 22.10. und Sekundärlage konsistent; Primärabruf am 30.10. ausstehend)

| Aussage | Quelle / Status |
| --- | --- |
| Schutzfrist: sechs Wochen vor ET, grundsätzlich acht Wochen nach Entbindung; bei früherer Geburt verlängert sich die Frist nach der Geburt | § 3 MuSchG (laut Doku 22.10.); Sekundärbestätigung per Websuche 30.10. (Krankenkassen-/Portaltexte) |
| Mutterschaftsgeld wird für die Schutzfristen **und den Entbindungstag** gezahlt | § 24i Abs. 3 SGB V bzw. § 19 MuSchG (laut Doku 22.10.); Sekundärsnippet 30.10.: "für die Schutzfristen vor und nach der Entbindung sowie für den Entbindungstag" (zusammenfassende Suchergebnisantwort, nicht Gesetzestext) |
| Für denselben Zeitraum gezahltes Mutterschaftsgeld wird auf Elterngeld angerechnet; Lebensmonate mit Mutterschaftsleistungen gelten als Basiselterngeldmonate der Mutter | § 3 BEEG (nur Sekundärquelle am 30.10.: nexvyra.de, abgeordnetenwatch.de – **keine amtlichen Quellen**) |
| Pauschales Mutterschaftsgeld (210 EUR, z. B. Privatversicherte) wird nicht angerechnet | Sekundär (Allianz-Merkblatt); amtlich zu verifizieren |

## Offen (auslegungsbedürftig)

1. **Zählt der Entbindungstag (Tag 0) für die Elterngeld-Anrechnung als Mutterschaftsleistungstag?** Schutzfrist nach Geburt beginnt am Folgetag (§§ 187/188 BGB, KomNet 4244), Mutterschaftsgeld und Arbeitgeberzuschuss werden aber auch für den Entbindungstag gezahlt. Daraus folgt: Schutzfristende, Zahlungszeitraum und Anrechnungszeitraum sind **nicht ohne weitere Begründung identisch**.
2. **Fall Geburt = ET = 20.05.2026 (synthetisch):** Modell = 4 Resttage im 2. Lebensmonat (Schutzfristende 15.07.), Bundesfamilienportal-Beispiel (Stand 22.10.) = 5 Resttage (Leistungen bis 14.07.). Beide Zahlen sind im Repo so festgehalten (`data/maternity-delta-evidence-2026-10-17.json`, `scripts/maternity-delta-check.mjs` – `UNRESOLVED_OFFICIAL_DISCREPANCY`). Eine Primärquelle, die die taggenaue Anrechnung eindeutig regelt, wurde **nicht gefunden**.
3. **Abgrenzung nach Versicherungsart und Zahlungsträger** (gesetzliche Kasse, Bundesamt für Soziale Sicherung/Mutterschaftsgeld, Arbeitgeberzuschuss): Wirkung auf die anteilige Anrechnung im 2. Lebensmonat ungeklärt.
4. **Zu verifizieren, sobald Netz freigegeben:** Wortlaut § 3 MuSchG, § 19 MuSchG, § 24i SGB V, § 3 BEEG (Anrechnung und Lebensmonatsbezug), Familienportal-Beispiel (Wortlaut/Stand), BSV-/GKV-Spitzenverband-Hinweise, ggf. Verwaltungsvorschriften zum BEEG und Rechtsprechung (BSG zur Anrechnung von Mutterschaftsleistungen).

## Entscheidungsvorschlag (muss von fachkundiger Stelle bestätigt werden)

- **Vorläufig konservativ bleiben:** Beide Werte (4 und 5) weiterhin als offene Abweichung führen; keine stille Festlegung im Rechner. Ergebnis im UI/Export weiterhin als nicht verbindlich kennzeichnen.
- **Falls eine Stelle bestätigen soll:** Hypothese A (4 Tage: Anrechnung bis Schutzfristende) vs. Hypothese B (5 Tage: Anrechnung folgt dem Familienportal-Beispiel, Leistungsende einen Tag früher). Die Stelle (Elterngeldstelle des Landes bzw. gesetzliche Krankenkasse, schriftlich und datiert) sollte entscheiden, ob der Entbindungstag in die Anrechnung fällt und wie der 2. Lebensmonat anteilig (x/30) gemindert wird.
- Erst danach: Geldlogik und Tests anpassen; Gate-Änderung ausschließlich durch die verantwortlichen Personen.

Dieses Dokument ist **keine Rechts- oder Leistungsauskunft** und hebt keinen Blocker auf.

## Nachtrag 24.12.2026: Primärquellen abgerufen (keine Fachfreigabe, kein Gate geändert)

- Fristrechnung: § 3 MuSchG (acht Wochen) mit §§ 187 Abs. 1, 188 Abs. 2 BGB ergibt für die Geburt am 20.05.2026 ein Schutzfristende am **15.07.2026**, also 26 Tage im 2. Lebensmonat (20.06.–19.07.) und **4** verbleibende Tage. Das entspricht dem Modell. Dies ist eine eigene Herleitung.
- Bundesfamilienportal, Elterngeld-FAQ, „Tageweise Verrechnung“: nennt für dasselbe Beispiel das Ende am **14. Juli** und **5** verbleibende Tage (https://familienportal.de/familienportal/familienleistungen/elterngeld/faq).
- § 19 Abs. 1 MuSchG und § 24i Abs. 3 SGB V: Mutterschaftsgeld auch für den Entbindungstag. § 3 Abs. 1 BEEG: anteilige Anrechnung. Keine der gelesenen Quellen erklärt den Unterschied von einem Tag.
- Ergebnis: Widerspruch zwischen Portalbeispiel und Fristrechnung. Klärung nur durch die Elterngeldstelle bzw. anhand des Bescheids der Krankenkasse; bis dahin bleibt der Blocker bestehen.

## Nachtrag 2 vom 24.12.2026: veröffentlichte Beispiele und Urteile (keine Fachfreigabe)

- ZBFS Bayern (Elterngeldstelle), FAQ „Berechnung (Höhe)“: Geburt 10.07.2024, Mutterschaftsgeld und Arbeitgeberzuschuss bis **04.09.2024** (Geburt + 56 Tage), 5 Resttage im 2. Lebensmonat (31 Tage). https://www.zbfs.bayern.de/familienleistungen/elterngeld/faq/berechnung_hoehe/
- Dieselbe Zählweise auf den 20.05.2026 übertragen (eigene Rechnung): Ende **15.07.**, **4** Resttage. Das entspricht Modell und Fristrechnung; das Familienportal-Beispiel (14.07., Geburt + 55) weicht ab.
- BSG B 10 EG 11/10 R (2011) und B 10 EG 4/20 R (2022) bestätigen bzw. behandeln die taggenaue Anrechnung, enthalten aber keinen Acht-Wochen-Standardfall, der die Frage entscheidet.
- NRW-Hinweisblatt BEEG (Stand Mai 2025): kein datiertes Beispiel zum Ende nach der Geburt gefunden.
- Bewertung: Die Belege sprechen überwiegend für 4 Tage. Verbindlich ist das nicht; der Blocker und die Gates bleiben unverändert, bis eine zuständige Stelle bestätigt.
