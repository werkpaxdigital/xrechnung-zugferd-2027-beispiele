#!/usr/bin/env node
/**
 * validate-xml.mjs — Leichtgewichtige Validierung der XRechnung-3.0-Beispiele.
 * Keine externen Abhängigkeiten (kein npm install nötig): nur Node.js-Bordmittel.
 *
 * Prüft pro Datei:
 *   1. Wohlgeformtheit: Tag-Balance (öffnende/schließende Tags, ignoriert
 *      selbstschließende Tags, Kommentare, Processing-Instructions, CDATA).
 *   2. Vorhandensein der wichtigsten EN 16931 Pflichtfelder (BT-1, BT-2,
 *      BT-27, BT-44, BT-112) — unabhängig vom XML-Dialekt (UBL cbc:/cac:
 *      oder UN/CEFACT CII ram:).
 *
 * Dies ist KEINE vollständige XSD-/Schematron-Validierung. Für eine
 * rechtsverbindliche Prüfung echter Rechnungen die offizielle KoSIT-
 * Validatorkonfiguration (https://github.com/itplr-kosit/validator) nutzen.
 *
 * Nutzung:  node validate-xml.mjs
 */

import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const samplesDir = join(__dirname, "samples");

function checkWellFormed(xml) {
  const tagRe = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/?[a-zA-Z_][\w:.\-]*(?:\s[^<>]*?)?\/?>/g;
  const stack = [];
  let m;
  while ((m = tagRe.exec(xml)) !== null) {
    const tag = m[0];
    if (tag.startsWith("<!--") || tag.startsWith("<?") || tag.startsWith("<![CDATA[")) continue;
    if (tag.endsWith("/>")) continue; // self-closing
    if (tag.startsWith("</")) {
      const name = tag.slice(2, -1).trim();
      const top = stack.pop();
      if (top !== name) {
        return { ok: false, error: `Nicht übereinstimmendes schließendes Tag </${name}> (erwartet: </${top}>)` };
      }
    } else {
      const name = tag.slice(1).replace(/\s[\s\S]*$/, "").replace(/>$/, "");
      stack.push(name);
    }
  }
  if (stack.length > 0) {
    return { ok: false, error: `${stack.length} Tag(s) nicht geschlossen: ${stack.join(", ")}` };
  }
  return { ok: true };
}

function hasLocalNameWithText(xml, localName) {
  const re = new RegExp("<(?:[a-zA-Z_][\\w.\\-]*:)?" + localName + "(?:\\s[^>]*)?>([^<]*)</(?:[a-zA-Z_][\\w.\\-]*:)?" + localName + ">", "i");
  const m = xml.match(re);
  return m && m[1] && m[1].trim().length > 0;
}

const REQUIRED_FIELDS = [
  { bt: "BT-1 Rechnungsnummer", names: ["ID"] },
  { bt: "BT-2 Rechnungsdatum", names: ["IssueDate", "DateTimeString"] },
  { bt: "BT-27 Verkäufername", names: ["RegistrationName", "Name"], scopePattern: /SellerTradeParty|AccountingSupplierParty/ },
  { bt: "BT-44 Käufername", names: ["RegistrationName", "Name"], scopePattern: /BuyerTradeParty|AccountingCustomerParty/ },
  { bt: "BT-112 Gesamtbetrag (brutto)", names: ["TaxInclusiveAmount", "GrandTotalAmount"] }
];

function checkRequiredFields(xml) {
  const missing = [];

  // BT-1: at least one <...:ID> with non-empty text anywhere (root-level invoice id)
  if (!hasLocalNameWithText(xml, "ID")) missing.push("BT-1 Rechnungsnummer (kein <ID> gefunden)");

  // BT-2
  if (!hasLocalNameWithText(xml, "IssueDate") && !hasLocalNameWithText(xml, "DateTimeString")) {
    missing.push("BT-2 Rechnungsdatum (kein <IssueDate>/<DateTimeString> gefunden)");
  }

  // BT-27 seller name: look inside AccountingSupplierParty or SellerTradeParty block
  const sellerBlock = xml.match(/<[\w:.\-]*AccountingSupplierParty[\s\S]*?<\/[\w:.\-]*AccountingSupplierParty>/i)
    || xml.match(/<[\w:.\-]*SellerTradeParty[\s\S]*?<\/[\w:.\-]*SellerTradeParty>/i);
  if (!sellerBlock || !(hasLocalNameWithText(sellerBlock[0], "RegistrationName") || hasLocalNameWithText(sellerBlock[0], "Name"))) {
    missing.push("BT-27 Verkäufername nicht gefunden");
  }

  // BT-44 buyer name
  const buyerBlock = xml.match(/<[\w:.\-]*AccountingCustomerParty[\s\S]*?<\/[\w:.\-]*AccountingCustomerParty>/i)
    || xml.match(/<[\w:.\-]*BuyerTradeParty[\s\S]*?<\/[\w:.\-]*BuyerTradeParty>/i);
  if (!buyerBlock || !(hasLocalNameWithText(buyerBlock[0], "RegistrationName") || hasLocalNameWithText(buyerBlock[0], "Name"))) {
    missing.push("BT-44 Käufername nicht gefunden");
  }

  // BT-112 gross total
  if (!hasLocalNameWithText(xml, "TaxInclusiveAmount") && !hasLocalNameWithText(xml, "GrandTotalAmount")) {
    missing.push("BT-112 Gesamtbetrag (brutto) nicht gefunden");
  }

  return missing;
}

let allOk = true;
const files = readdirSync(samplesDir).filter((f) => f.endsWith(".xml")).sort();

console.log(`\nXRechnung 3.0 Beispiel-Validierung (${files.length} Dateien)\n${"=".repeat(60)}`);

for (const file of files) {
  const full = join(samplesDir, file);
  const xml = readFileSync(full, "utf8");
  console.log(`\n📄 ${file}`);

  if (!xml.startsWith("<?xml")) {
    console.log("  ❌ Datei beginnt nicht mit <?xml ...?> Deklaration");
    allOk = false;
    continue;
  }

  const wf = checkWellFormed(xml);
  if (!wf.ok) {
    console.log(`  ❌ Nicht wohlgeformt: ${wf.error}`);
    allOk = false;
    continue;
  }
  console.log("  ✅ Wohlgeformtes XML (Tag-Balance OK)");

  const missing = checkRequiredFields(xml);
  if (missing.length > 0) {
    console.log("  ❌ Fehlende Pflichtfelder:");
    missing.forEach((m) => console.log(`     - ${m}`));
    allOk = false;
  } else {
    console.log("  ✅ Alle geprüften EN 16931-Pflichtfelder vorhanden (BT-1, BT-2, BT-27, BT-44, BT-112)");
  }
}

console.log(`\n${"=".repeat(60)}`);
if (allOk) {
  console.log("✅ Alle Beispieldateien bestehen die Prüfung.\n");
  process.exit(0);
} else {
  console.log("❌ Mindestens eine Datei ist fehlerhaft — siehe oben.\n");
  process.exit(1);
}
