# XRechnung & ZUGFeRD 2027 — Beispieldateien / Sample Files

Vier gültige, gut dokumentierte **XRechnung 3.0**-Beispieldateien (UBL 2.1 und UN/CEFACT CII) für Entwickler, Steuerberater und Softwarehäuser, die sich auf die ab 2027 verpflichtende elektronische Rechnung (E-Rechnung) in Deutschland vorbereiten — plus ein abhängigkeitsfreier Validator.

Four well-documented, valid **XRechnung 3.0** sample invoices (UBL 2.1 and UN/CEFACT CII) for developers, tax advisors, and software vendors preparing for Germany's mandatory 2027 e-invoicing (E-Rechnung) rules — plus a dependency-free validator script.

> ⚠️ **Hinweis / Disclaimer:** Alle Beispieldateien sind frei erfunden (Namen, IBANs, Beträge) und dienen ausschließlich Lern- und Testzwecken. Sie stellen **keine Steuerberatung** dar. / All sample data (names, IBANs, amounts) is fictional and for learning/testing only. **This is not tax advice.**

---

## 🇩🇪 Deutsch

### Inhalt

| Datei | Format | Beschreibung |
|---|---|---|
| `samples/01-xrechnung-3.0-ubl-b2b-standard.xml` | UBL 2.1 | Standard-B2B-Rechnung (TypeCode 380), 19% USt., eine Position |
| `samples/02-xrechnung-3.0-cii-handwerk-bau.xml` | UN/CEFACT CII | Handwerker-/Baurechnung mit Metraß-Position (m²), Zahlungsfrist |
| `samples/03-xrechnung-3.0-kleinunternehmer-19ustg.xml` | UBL 2.1 | Kleinunternehmer-Rechnung mit USt.-Kategorie „E" (von der Steuer befreit) gemäß § 19 UStG |
| `samples/04-xrechnung-3.0-gutschrift-381.xml` | UBL 2.1 | Gutschrift/Rechnungskorrektur (TypeCode 381) mit `BillingReference` auf die Originalrechnung |
| `validate-xml.mjs` | — | Abhängigkeitsfreies Node.js-Validierungsskript (Wohlgeformtheit + EN 16931-Kernfelder) |

### 2027 E-Rechnung — Kernfelder (Auszug)

| BT-Nr. | Feld | UBL-Element | CII-Element |
|---|---|---|---|
| BT-1 | Rechnungsnummer | `cbc:ID` | `ram:ID` |
| BT-2 | Rechnungsdatum | `cbc:IssueDate` | `ram:IssueDateTime/udt:DateTimeString` |
| BT-3 | Rechnungstyp (380=Rechnung, 381=Gutschrift) | `cbc:InvoiceTypeCode` | `ram:TypeCode` |
| BT-5 | Rechnungswährung | `cbc:DocumentCurrencyCode` | `ram:InvoiceCurrencyCode` |
| BT-27 | Name Verkäufer | `cac:AccountingSupplierParty/.../cbc:RegistrationName` | `ram:SellerTradeParty/ram:Name` |
| BT-31 | USt-IdNr. Verkäufer | `cac:PartyTaxScheme/cbc:CompanyID` | `ram:SpecifiedTaxRegistration/ram:ID` |
| BT-44 | Name Käufer | `cac:AccountingCustomerParty/.../cbc:RegistrationName` | `ram:BuyerTradeParty/ram:Name` |
| BT-84 | IBAN | `cac:PayeeFinancialAccount/cbc:ID` | `ram:PayeePartyCreditorFinancialAccount/ram:IBANID` |
| BT-109 | Gesamtbetrag ohne USt. | `cbc:TaxExclusiveAmount` | `ram:TaxBasisTotalAmount` |
| BT-110 | Gesamtbetrag USt. | `cac:TaxTotal/cbc:TaxAmount` | `ram:TaxTotalAmount` |
| BT-112 | Gesamtbetrag mit USt. | `cbc:TaxInclusiveAmount` | `ram:GrandTotalAmount` |
| BT-118 | USt.-Kategorie (S=Standard, E=befreit) | `cac:TaxCategory/cbc:ID` | `ram:ApplicableTradeTax/ram:CategoryCode` |

### Validator ausführen

```bash
node validate-xml.mjs
```

Keine Installation nötig — reines Node.js (ab v14), keine npm-Abhängigkeiten. Prüft Wohlgeformtheit (Tag-Balance) und das Vorhandensein der wichtigsten EN 16931-Pflichtfelder (BT-1, BT-2, BT-27, BT-44, BT-112).

> Für eine **rechtsverbindliche** Validierung echter Rechnungen die offizielle [KoSIT-Validatorkonfiguration](https://github.com/itplr-kosit/validator) verwenden — dieses Skript ist ein leichtgewichtiges Lern- und CI-Hilfsmittel, keine vollständige Schematron-/XSD-Prüfung.

### Live testen

Diese Beispieldateien können direkt im kostenlosen, 100% lokal arbeitenden [WerkPax XRechnung Viewer](https://werkpax.com/tools?tool=xrechnung-viewer) hochgeladen werden (keine Server-Übertragung).

Weitere kostenlose Tools zum Thema:
- [XRechnung & ZUGFeRD Viewer](https://werkpax.com/tools?tool=xrechnung-viewer) — liest Rechnungen lokal im Browser
- [§ 19 UStG Kleinunternehmer-Grenzcheck](https://werkpax.com/tools?tool=kleinunternehmer-grenze-check) — prüft die Schwellenwerte 2027
- [Kleinunternehmer & Selbstständige 2027 — Ratgeber](https://werkpax.com/fuer/kleinunternehmer-selbststaendige-2027)
- [WerkPax.com](https://werkpax.com) — 29 einmalig kaufbare B2B/B2C-Programme & Excel-Pakete ohne Abo, 55 kostenlose Online-Tools

### Lizenz

MIT — siehe [LICENSE](LICENSE). Frei verwendbar für eigene Tests, CI-Pipelines, Schulungen und Demos.

---

## 🇬🇧 English

### Contents

| File | Format | Description |
|---|---|---|
| `samples/01-xrechnung-3.0-ubl-b2b-standard.xml` | UBL 2.1 | Standard B2B invoice (TypeCode 380), 19% VAT, one line item |
| `samples/02-xrechnung-3.0-cii-handwerk-bau.xml` | UN/CEFACT CII | Trade/construction invoice with a per-m² line item and payment terms |
| `samples/03-xrechnung-3.0-kleinunternehmer-19ustg.xml` | UBL 2.1 | Small-business invoice using VAT category "E" (exempt) under § 19 UStG |
| `samples/04-xrechnung-3.0-gutschrift-381.xml` | UBL 2.1 | Credit note / invoice correction (TypeCode 381) with `BillingReference` to the original invoice |
| `validate-xml.mjs` | — | Dependency-free Node.js validator (well-formedness + core EN 16931 fields) |

### Germany's 2027 e-invoicing mandate — key fields

See the German-language table above for the full BT-number → UBL/CII element mapping (BT-1 invoice number, BT-27 seller name, BT-44 buyer name, BT-112 gross total, and more).

### Running the validator

```bash
node validate-xml.mjs
```

No install required — plain Node.js (v14+), zero npm dependencies. Checks XML well-formedness (tag balance) and the presence of the core EN 16931 mandatory fields (BT-1, BT-2, BT-27, BT-44, BT-112).

> For **legally binding** validation of real invoices, use the official [KoSIT validator configuration](https://github.com/itplr-kosit/validator) — this script is a lightweight learning/CI aid, not a full Schematron/XSD check.

### Try it live

These sample files can be uploaded directly into the free, 100%-local [WerkPax XRechnung Viewer](https://werkpax.com/tools?tool=xrechnung-viewer) (no server upload, ever).

More free tools on the topic:
- [XRechnung & ZUGFeRD Viewer](https://werkpax.com/tools?tool=xrechnung-viewer) — reads invoices locally in your browser
- [§ 19 UStG small-business threshold check](https://werkpax.com/tools?tool=kleinunternehmer-grenze-check) — checks the 2027 thresholds
- [Small business & freelancers 2027 guide](https://werkpax.com/fuer/kleinunternehmer-selbststaendige-2027)
- [WerkPax.com](https://werkpax.com) — 29 one-time-purchase B2B/B2C programs & Excel bundles, no subscription, 55 free online tools

### License

MIT — see [LICENSE](LICENSE). Free to use for your own tests, CI pipelines, training, and demos.
