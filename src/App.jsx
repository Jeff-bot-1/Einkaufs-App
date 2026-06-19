import React, { useState, useMemo } from "react";

// Produkt- und Preisdatenbank (CHF), realistische Richtpreise Stand 2026
// unit = Preiseinheit (Basis für den Listenpreis), packSize = tatsächlich kaufbare Packung im Laden
const STORES = ["Migros", "Coop", "Aldi", "Lidl", "Denner", "Volg", "Spar"];

const PRODUCTS = [
  { id: 1, name: "Eier", category: "Eier & Milchprodukte", unit: "1 Stk", packSize: { amount: 6, unit: "Stk", label: "6er-Pack" }, prices: { Migros: 0.55, Coop: 0.58, Aldi: 0.42, Lidl: 0.42, Denner: 0.50, Volg: 0.62, Spar: 0.60 } },
  { id: 2, name: "Milch", category: "Eier & Milchprodukte", unit: "1L", packSize: { amount: 1, unit: "L", label: "1L-Flasche" }, prices: { Migros: 1.55, Coop: 1.60, Aldi: 1.15, Lidl: 1.15, Denner: 1.35, Volg: 1.70, Spar: 1.65 } },
  { id: 3, name: "Butter", category: "Eier & Milchprodukte", unit: "100g", packSize: { amount: 250, unit: "g", label: "250g-Packung" }, prices: { Migros: 1.95, Coop: 2.00, Aldi: 1.65, Lidl: 1.65, Denner: 1.80, Volg: 2.10, Spar: 2.05 } },
  { id: 4, name: "Sahne", category: "Eier & Milchprodukte", unit: "100ml", packSize: { amount: 250, unit: "ml", label: "250ml-Becher" }, prices: { Migros: 1.10, Coop: 1.15, Aldi: 0.85, Lidl: 0.85, Denner: 0.98, Volg: 1.20, Spar: 1.18 } },
  { id: 5, name: "Joghurt", category: "Eier & Milchprodukte", unit: "100g", packSize: { amount: 180, unit: "g", label: "180g-Becher" }, prices: { Migros: 0.45, Coop: 0.47, Aldi: 0.32, Lidl: 0.32, Denner: 0.40, Volg: 0.50, Spar: 0.48 } },
  { id: 6, name: "Käse", category: "Eier & Milchprodukte", unit: "100g", packSize: { amount: 200, unit: "g", label: "200g-Stück" }, prices: { Migros: 2.20, Coop: 2.30, Aldi: 1.80, Lidl: 1.80, Denner: 2.00, Volg: 2.40, Spar: 2.35 } },
  { id: 54, name: "Magerquark", category: "Eier & Milchprodukte", unit: "100g", packSize: { amount: 250, unit: "g", label: "250g-Becher" }, prices: { Migros: 0.55, Coop: 0.58, Aldi: 0.40, Lidl: 0.40, Denner: 0.50, Volg: 0.60, Spar: 0.58 } },
  { id: 7, name: "Mehl", category: "Getreide, Teige & Kohlenhydrate", unit: "1kg", packSize: { amount: 1, unit: "kg", label: "1kg-Beutel" }, prices: { Migros: 1.20, Coop: 1.25, Aldi: 0.85, Lidl: 0.85, Denner: 1.05, Volg: 1.40, Spar: 1.35 } },
  { id: 8, name: "Zucker", category: "Getreide, Teige & Kohlenhydrate", unit: "1kg", packSize: { amount: 1, unit: "kg", label: "1kg-Beutel" }, prices: { Migros: 1.45, Coop: 1.50, Aldi: 1.10, Lidl: 1.10, Denner: 1.30, Volg: 1.60, Spar: 1.55 } },
  { id: 9, name: "Backpulver", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 17, unit: "g", label: "Päckchen à 17g" }, prices: { Migros: 0.80, Coop: 0.85, Aldi: 0.55, Lidl: 0.55, Denner: 0.70, Volg: 0.90, Spar: 0.88 } },
  { id: 10, name: "Hefe", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 42, unit: "g", label: "Würfel à 42g" }, prices: { Migros: 1.60, Coop: 1.65, Aldi: 1.20, Lidl: 1.20, Denner: 1.45, Volg: 1.80, Spar: 1.75 } },
  { id: 11, name: "Reis", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 1000, unit: "g", label: "1kg-Beutel" }, prices: { Migros: 0.40, Coop: 0.42, Aldi: 0.28, Lidl: 0.28, Denner: 0.35, Volg: 0.45, Spar: 0.44 } },
  { id: 12, name: "Nudeln", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 500, unit: "g", label: "500g-Packung" }, prices: { Migros: 0.35, Coop: 0.37, Aldi: 0.22, Lidl: 0.22, Denner: 0.30, Volg: 0.40, Spar: 0.38 } },
  { id: 13, name: "Kartoffeln", category: "Getreide, Teige & Kohlenhydrate", unit: "1kg", packSize: { amount: 2, unit: "kg", label: "2kg-Netz" }, prices: { Migros: 2.40, Coop: 2.50, Aldi: 1.80, Lidl: 1.80, Denner: 2.10, Volg: 2.70, Spar: 2.60 } },
  { id: 14, name: "Haferflocken", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 500, unit: "g", label: "500g-Packung" }, prices: { Migros: 0.45, Coop: 0.47, Aldi: 0.30, Lidl: 0.30, Denner: 0.38, Volg: 0.50, Spar: 0.48 } },
  { id: 15, name: "Vollkornbrot", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 500, unit: "g", label: "500g-Brot" }, prices: { Migros: 0.65, Coop: 0.68, Aldi: 0.48, Lidl: 0.48, Denner: 0.58, Volg: 0.72, Spar: 0.70 } },
  { id: 16, name: "Couscous", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 500, unit: "g", label: "500g-Packung" }, prices: { Migros: 0.55, Coop: 0.58, Aldi: 0.38, Lidl: 0.38, Denner: 0.48, Volg: 0.62, Spar: 0.60 } },
  { id: 17, name: "Quinoa", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 400, unit: "g", label: "400g-Packung" }, prices: { Migros: 1.40, Coop: 1.45, Aldi: 1.05, Lidl: 1.05, Denner: 1.25, Volg: 1.55, Spar: 1.50 } },
  { id: 18, name: "Tortillas", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 320, unit: "g", label: "Packung à 8 Stk / 320g" }, prices: { Migros: 0.70, Coop: 0.73, Aldi: 0.50, Lidl: 0.50, Denner: 0.62, Volg: 0.78, Spar: 0.75 } },
  { id: 19, name: "Pizzateig", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 280, unit: "g", label: "Rolle à 280g" }, prices: { Migros: 0.60, Coop: 0.63, Aldi: 0.42, Lidl: 0.42, Denner: 0.52, Volg: 0.68, Spar: 0.65 } },
  { id: 20, name: "Blätterteig", category: "Getreide, Teige & Kohlenhydrate", unit: "100g", packSize: { amount: 270, unit: "g", label: "Rolle à 270g" }, prices: { Migros: 0.75, Coop: 0.78, Aldi: 0.52, Lidl: 0.52, Denner: 0.65, Volg: 0.82, Spar: 0.80 } },
  { id: 21, name: "Zwiebeln", category: "Gemüse", unit: "1kg", packSize: { amount: 1, unit: "kg", label: "1kg-Netz" }, prices: { Migros: 1.80, Coop: 1.90, Aldi: 1.20, Lidl: 1.20, Denner: 1.55, Volg: 2.00, Spar: 1.95 } },
  { id: 22, name: "Knoblauch", category: "Gemüse", unit: "1kg", packSize: { amount: 50, unit: "g", label: "Netz à 3 Knollen / 50g" }, prices: { Migros: 9.50, Coop: 9.80, Aldi: 6.50, Lidl: 6.50, Denner: 8.00, Volg: 10.50, Spar: 10.00 } },
  { id: 23, name: "Karotten", category: "Gemüse", unit: "1kg", packSize: { amount: 1, unit: "kg", label: "1kg-Beutel" }, prices: { Migros: 1.60, Coop: 1.70, Aldi: 1.10, Lidl: 1.10, Denner: 1.40, Volg: 1.80, Spar: 1.75 } },
  { id: 24, name: "Tomaten", category: "Gemüse", unit: "1kg", packSize: { amount: 500, unit: "g", label: "500g-Netz" }, prices: { Migros: 3.80, Coop: 3.95, Aldi: 2.60, Lidl: 2.60, Denner: 3.30, Volg: 4.10, Spar: 4.00 } },
  { id: 25, name: "Tomatenmark", category: "Gemüse", unit: "100ml", packSize: { amount: 200, unit: "ml", label: "Tube à 200g" }, prices: { Migros: 0.85, Coop: 0.88, Aldi: 0.55, Lidl: 0.55, Denner: 0.72, Volg: 0.95, Spar: 0.90 } },
  { id: 26, name: "Paprika", category: "Gemüse", unit: "100g", packSize: { amount: 300, unit: "g", label: "3er-Pack (~300g)" }, prices: { Migros: 0.65, Coop: 0.68, Aldi: 0.45, Lidl: 0.45, Denner: 0.58, Volg: 0.72, Spar: 0.70 } },
  { id: 27, name: "Gurken", category: "Gemüse", unit: "100g", packSize: { amount: 400, unit: "g", label: "1 Stk (~400g)" }, prices: { Migros: 0.40, Coop: 0.42, Aldi: 0.28, Lidl: 0.28, Denner: 0.35, Volg: 0.45, Spar: 0.43 } },
  { id: 28, name: "Brokkoli", category: "Gemüse", unit: "100g", packSize: { amount: 350, unit: "g", label: "1 Stk (~350g)" }, prices: { Migros: 0.55, Coop: 0.58, Aldi: 0.38, Lidl: 0.38, Denner: 0.48, Volg: 0.62, Spar: 0.60 } },
  { id: 29, name: "Spinat", category: "Gemüse", unit: "100g", packSize: { amount: 150, unit: "g", label: "150g-Beutel" }, prices: { Migros: 0.60, Coop: 0.63, Aldi: 0.42, Lidl: 0.42, Denner: 0.52, Volg: 0.68, Spar: 0.65 } },
  { id: 30, name: "Pilze", category: "Gemüse", unit: "100g", packSize: { amount: 250, unit: "g", label: "250g-Schale" }, prices: { Migros: 0.70, Coop: 0.73, Aldi: 0.48, Lidl: 0.48, Denner: 0.62, Volg: 0.78, Spar: 0.75 } },
  { id: 31, name: "Hähnchenfleisch", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 350, unit: "g", label: "350g-Packung (Brust)" }, prices: { Migros: 2.40, Coop: 2.50, Aldi: 1.85, Lidl: 1.85, Denner: 2.15, Volg: 2.65, Spar: 2.60 } },
  { id: 32, name: "Hackfleisch", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 400, unit: "g", label: "400g-Packung" }, prices: { Migros: 2.20, Coop: 2.30, Aldi: 1.70, Lidl: 1.70, Denner: 1.98, Volg: 2.45, Spar: 2.40 } },
  { id: 33, name: "Rindfleisch", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 300, unit: "g", label: "300g-Packung (Streifen)" }, prices: { Migros: 4.50, Coop: 4.70, Aldi: 3.60, Lidl: 3.60, Denner: 4.10, Volg: 5.00, Spar: 4.90 } },
  { id: 34, name: "Speck", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 150, unit: "g", label: "150g-Packung" }, prices: { Migros: 2.60, Coop: 2.70, Aldi: 1.95, Lidl: 1.95, Denner: 2.30, Volg: 2.85, Spar: 2.80 } },
  { id: 35, name: "Thunfisch", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 160, unit: "g", label: "Dose à 160g (Abtropfgewicht)" }, prices: { Migros: 2.10, Coop: 2.20, Aldi: 1.60, Lidl: 1.60, Denner: 1.90, Volg: 2.35, Spar: 2.30 } },
  { id: 36, name: "Lachs", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 250, unit: "g", label: "250g-Packung (2 Filets)" }, prices: { Migros: 4.80, Coop: 5.00, Aldi: 3.90, Lidl: 3.90, Denner: 4.40, Volg: 5.30, Spar: 5.20 } },
  { id: 37, name: "Tofu", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 280, unit: "g", label: "280g-Packung" }, prices: { Migros: 1.10, Coop: 1.15, Aldi: 0.80, Lidl: 0.80, Denner: 0.98, Volg: 1.25, Spar: 1.20 } },
  { id: 38, name: "Kichererbsen", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 400, unit: "g", label: "Dose à 400g (Abtropfgewicht ~240g)" }, prices: { Migros: 0.50, Coop: 0.52, Aldi: 0.35, Lidl: 0.35, Denner: 0.44, Volg: 0.56, Spar: 0.54 } },
  { id: 39, name: "Linsen", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 500, unit: "g", label: "500g-Beutel (trocken)" }, prices: { Migros: 0.55, Coop: 0.58, Aldi: 0.38, Lidl: 0.38, Denner: 0.48, Volg: 0.62, Spar: 0.60 } },
  { id: 40, name: "Bohnen", category: "Fleisch, Fisch & Proteinquellen", unit: "100g", packSize: { amount: 400, unit: "g", label: "Dose à 400g (Abtropfgewicht ~240g)" }, prices: { Migros: 0.48, Coop: 0.50, Aldi: 0.33, Lidl: 0.33, Denner: 0.42, Volg: 0.54, Spar: 0.52 } },
  { id: 41, name: "Olivenöl", category: "Öle, Saucen & Würzmittel", unit: "100ml", packSize: { amount: 500, unit: "ml", label: "500ml-Flasche" }, prices: { Migros: 1.80, Coop: 1.90, Aldi: 1.30, Lidl: 1.30, Denner: 1.60, Volg: 2.00, Spar: 1.95 } },
  { id: 42, name: "Essig", category: "Öle, Saucen & Würzmittel", unit: "100ml", packSize: { amount: 500, unit: "ml", label: "500ml-Flasche" }, prices: { Migros: 0.55, Coop: 0.58, Aldi: 0.38, Lidl: 0.38, Denner: 0.48, Volg: 0.62, Spar: 0.60 } },
  { id: 43, name: "Sojasauce", category: "Öle, Saucen & Würzmittel", unit: "100ml", packSize: { amount: 250, unit: "ml", label: "250ml-Flasche" }, prices: { Migros: 1.30, Coop: 1.35, Aldi: 0.95, Lidl: 0.95, Denner: 1.15, Volg: 1.45, Spar: 1.40 } },
  { id: 44, name: "Senf", category: "Öle, Saucen & Würzmittel", unit: "100g", packSize: { amount: 200, unit: "g", label: "200g-Tube" }, prices: { Migros: 0.90, Coop: 0.95, Aldi: 0.62, Lidl: 0.62, Denner: 0.78, Volg: 1.00, Spar: 0.98 } },
  { id: 45, name: "Mayonnaise", category: "Öle, Saucen & Würzmittel", unit: "100g", packSize: { amount: 250, unit: "g", label: "250g-Tube" }, prices: { Migros: 1.10, Coop: 1.15, Aldi: 0.78, Lidl: 0.78, Denner: 0.95, Volg: 1.25, Spar: 1.20 } },
  { id: 46, name: "Salz", category: "Gewürze", unit: "100g", packSize: { amount: 500, unit: "g", label: "500g-Packung" }, prices: { Migros: 0.35, Coop: 0.37, Aldi: 0.22, Lidl: 0.22, Denner: 0.30, Volg: 0.40, Spar: 0.38 } },
  { id: 47, name: "Schwarzer Pfeffer", category: "Gewürze", unit: "100g", packSize: { amount: 40, unit: "g", label: "Mühle/Streuer à 40g" }, prices: { Migros: 3.20, Coop: 3.30, Aldi: 2.40, Lidl: 2.40, Denner: 2.90, Volg: 3.50, Spar: 3.40 } },
  { id: 48, name: "Paprikapulver", category: "Gewürze", unit: "100g", packSize: { amount: 50, unit: "g", label: "Streuer à 50g" }, prices: { Migros: 2.40, Coop: 2.50, Aldi: 1.80, Lidl: 1.80, Denner: 2.15, Volg: 2.65, Spar: 2.60 } },
  { id: 49, name: "Currypulver", category: "Gewürze", unit: "100g", packSize: { amount: 50, unit: "g", label: "Streuer à 50g" }, prices: { Migros: 2.60, Coop: 2.70, Aldi: 1.95, Lidl: 1.95, Denner: 2.30, Volg: 2.85, Spar: 2.80 } },
  { id: 50, name: "Zitronen", category: "Obst", unit: "1kg", packSize: { amount: 500, unit: "g", label: "Netz à 4 Stk (~500g)" }, prices: { Migros: 3.50, Coop: 3.65, Aldi: 2.40, Lidl: 2.40, Denner: 3.00, Volg: 3.90, Spar: 3.80 } },
  { id: 51, name: "Apfel", category: "Obst", unit: "1kg", packSize: { amount: 1, unit: "kg", label: "1kg-Beutel" }, prices: { Migros: 3.20, Coop: 3.35, Aldi: 2.20, Lidl: 2.20, Denner: 2.75, Volg: 3.55, Spar: 3.45 } },
  { id: 52, name: "Banane", category: "Obst", unit: "1kg", packSize: { amount: 1, unit: "kg", label: "1kg (ca. 6-7 Stk)" }, prices: { Migros: 2.60, Coop: 2.70, Aldi: 1.80, Lidl: 1.80, Denner: 2.25, Volg: 2.90, Spar: 2.80 } },
  { id: 53, name: "Avocado", category: "Obst", unit: "100g", packSize: { amount: 200, unit: "g", label: "1 Stk (~200g)" }, prices: { Migros: 1.20, Coop: 1.25, Aldi: 0.85, Lidl: 0.85, Denner: 1.05, Volg: 1.35, Spar: 1.30 } },
];

function priceFor(productId, store) {
  const p = PRODUCTS.find((x) => x.id === productId);
  if (!p) return 0;
  return p.prices[store] ?? Object.values(p.prices)[0];
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function activeDeal(deals, productId, store) {
  const key = `${productId}_${store}`;
  const deal = deals[key];
  if (!deal) return null;
  if (deal.until && deal.until < todayISO()) return null;
  return deal;
}

function effectivePriceFor(productId, store, deals) {
  const deal = activeDeal(deals, productId, store);
  if (deal) return deal.price;
  return priceFor(productId, store);
}

function cheapestStoreFor(productId, deals) {
  const p = PRODUCTS.find((x) => x.id === productId);
  if (!p) return null;
  let best = null;
  for (const s of STORES) {
    const price = deals ? effectivePriceFor(productId, s, deals) : p.prices[s];
    if (best === null || price < best.price) best = { store: s, price };
  }
  return best ? best.store : null;
}

// Rundet eine benötigte Menge auf ganze, im Laden kaufbare Packungen auf.
// Gibt { packs, label, totalAmount } zurück, z.B. { packs: 2, label: "500g-Packung", totalAmount: 1000 }
function roundToPacks(neededAmount, neededUnit, product) {
  const pack = product.packSize;
  if (!pack) return { packs: 1, label: product.unit, totalAmount: neededAmount };

  // benötigte Menge in die Einheit der Packung umrechnen
  let neededInPackUnit = neededAmount;
  if (neededUnit === "g" && pack.unit === "kg") neededInPackUnit = neededAmount / 1000;
  else if (neededUnit === "kg" && pack.unit === "g") neededInPackUnit = neededAmount * 1000;
  else if (neededUnit === "ml" && pack.unit === "L") neededInPackUnit = neededAmount / 1000;
  else if (neededUnit === "L" && pack.unit === "ml") neededInPackUnit = neededAmount * 1000;
  // sonst: gleiche Einheit (g/g, ml/ml, Stk/Stk) -> keine Umrechnung nötig

  const packs = Math.max(1, Math.ceil(neededInPackUnit / pack.amount));
  return { packs, label: pack.label, totalAmount: packs * pack.amount, packUnit: pack.unit };
}


// Rezeptdatenbank: 28 einfache Alltagsrezepte (Schweizer Küche, wenig Aufwand)
// ingredients: { productId, amount, unit } -- amount bezieht sich auf 'portions' Portionen
// scores 1-5 (5 = sehr gesund / sehr günstig)
// Rezepte 1-28, überarbeitet mit ausführlicheren Schritt-für-Schritt-Anleitungen
const RECIPES_BASE = [
  {
    id: 1, name: "Haferflocken-Porridge mit Banane", slot: ["Frühstück", "Abend"],
    portions: 1, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 4, budgetScore: 5, kcal: 380, time: 8,
    ingredients: [
      { productId: 14, amount: 50, unit: "g" },
      { productId: 2, amount: 200, unit: "ml" },
      { productId: 52, amount: 1, unit: "Stk" },
    ],
    steps: [
      "Milch in einem kleinen Topf bei mittlerer Hitze erwärmen, bis sie heiss, aber noch nicht am Kochen ist (kleine Bläschen am Rand reichen).",
      "Haferflocken einrühren und die Hitze auf klein stellen.",
      "3–4 Min. köcheln lassen und dabei alle 30 Sekunden umrühren, damit nichts am Topfboden ansetzt. Der Porridge ist fertig, wenn er cremig-dickflüssig ist.",
      "Vom Herd nehmen, kurz 1 Min. stehen lassen, damit er noch etwas nachquillt.",
      "Banane in Scheiben schneiden und auf dem Porridge anrichten. Nach Belieben warm servieren.",
    ],
  },
  {
    id: 2, name: "Overnight Oats", slot: ["Frühstück"],
    portions: 1, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 5, kcal: 350, time: 5,
    ingredients: [
      { productId: 14, amount: 50, unit: "g" },
      { productId: 2, amount: 150, unit: "ml" },
      { productId: 5, amount: 100, unit: "g" },
      { productId: 52, amount: 1, unit: "Stk" },
    ],
    steps: [
      "Haferflocken in ein verschliessbares Glas oder eine Box geben.",
      "Milch und Joghurt dazugeben und gut verrühren, bis keine trockenen Stellen mehr sichtbar sind.",
      "Mit einem Deckel verschliessen und mindestens 6 Stunden, am besten über Nacht, im Kühlschrank ziehen lassen — so quellen die Flocken vollständig und werden cremig.",
      "Am Morgen die Konsistenz prüfen; bei Bedarf einen Schuss Milch unterrühren, falls es zu dick geworden ist.",
      "Banane in Scheiben schneiden und vor dem Servieren obenauf verteilen.",
    ],
  },
  {
    id: 3, name: "Gemüse-Omelette", slot: ["Mittag", "Abend"],
    portions: 1, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 4, budgetScore: 4, kcal: 320, time: 15,
    ingredients: [
      { productId: 1, amount: 3, unit: "Stk" },
      { productId: 26, amount: 50, unit: "g" },
      { productId: 29, amount: 50, unit: "g" },
      { productId: 6, amount: 30, unit: "g" },
      { productId: 46, amount: 1, unit: "g" },
    ],
    steps: [
      "Paprika in feine Streifen oder Würfel schneiden, Spinat grob hacken.",
      "Etwas Öl in einer beschichteten Pfanne bei mittlerer Hitze erwärmen, Paprika dazugeben und 3 Min. anbraten.",
      "Spinat dazugeben und weitere 1–2 Min. mitbraten, bis er zusammenfällt.",
      "Eier in einer Schüssel mit einer Prise Salz verquirlen und über das Gemüse in die Pfanne geben. Die Pfanne leicht schwenken, damit sich die Eimasse gleichmässig verteilt.",
      "Bei mittlerer bis kleiner Hitze 2–3 Min. stocken lassen, bis der Rand fest, die Mitte aber noch leicht weich ist. Käse darüberstreuen, einmal zusammenklappen und vom Herd nehmen — er schmilzt durch die Resthitze.",
    ],
  },
  {
    id: 4, name: "Ofenkartoffeln mit Kräuterquark", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 5, kcal: 420, time: 40,
    ingredients: [
      { productId: 13, amount: 600, unit: "g" },
      { productId: 54, amount: 200, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
      { productId: 46, amount: 2, unit: "g" },
      { productId: 47, amount: 1, unit: "g" },
    ],
    steps: [
      "Ofen auf 200°C (Ober-/Unterhitze) vorheizen, damit er beim Einschieben schon die richtige Temperatur hat.",
      "Kartoffeln gründlich waschen, der Schale wegen am besten mit einer Bürste, und längs halbieren.",
      "In einer Schüssel mit Öl, Salz und Pfeffer vermischen, sodass alle Schnittflächen leicht benetzt sind.",
      "Mit der Schnittfläche nach unten auf ein mit Backpapier ausgelegtes Blech legen (so werden sie an der Schnittfläche schön braun) und 30–35 Min. backen, bis sie mit einer Gabel weich durchstechbar und goldbraun sind.",
      "Während die Kartoffeln backen, Magerquark mit Salz und Pfeffer glattrühren, bei Bedarf einen Schuss Wasser für eine cremigere Konsistenz zugeben. Zu den fertigen Kartoffeln servieren.",
    ],
  },
  {
    id: 5, name: "Spaghetti mit Gemüsesauce", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 3, budgetScore: 5, kcal: 480, time: 25,
    ingredients: [
      { productId: 12, amount: 200, unit: "g" },
      { productId: 24, amount: 300, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 22, amount: 10, unit: "g" },
      { productId: 25, amount: 50, unit: "ml" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Reichlich Wasser in einem grossen Topf salzen und zum Kochen bringen. Nudeln dazugeben und nach Packungsanweisung kochen (meist 8–10 Min.), bis sie bissfest sind.",
      "Während die Nudeln kochen, Zwiebeln fein würfeln und Knoblauch fein hacken oder pressen.",
      "Öl in einer Pfanne bei mittlerer Hitze erwärmen, Zwiebeln und Knoblauch darin 3–4 Min. andünsten, bis die Zwiebeln glasig und weich sind (nicht braun werden lassen, sonst wird es bitter).",
      "Tomaten und Tomatenmark dazugeben, gut verrühren und bei kleiner Hitze 10 Min. köcheln lassen, bis die Sauce eindickt. Mit Salz und Pfeffer abschmecken.",
      "Nudeln abtropfen lassen, dabei etwas Nudelwasser zurückbehalten. Nudeln in die Sauce geben, kurz durchschwenken und bei Bedarf etwas Nudelwasser für eine sämigere Konsistenz zugeben.",
    ],
  },
  {
    id: 6, name: "Hähnchen-Reis-Pfanne", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 4, budgetScore: 3, kcal: 520, time: 30,
    ingredients: [
      { productId: 31, amount: 300, unit: "g" },
      { productId: 11, amount: 150, unit: "g" },
      { productId: 23, amount: 150, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Reis nach Packungsanweisung in Salzwasser kochen (meist 15–18 Min.), dann abtropfen lassen.",
      "Hähnchenfleisch trocken tupfen (für besseres Anbraten) und in 2 cm grosse Würfel schneiden.",
      "Öl in einer Pfanne stark erhitzen, Hähnchenwürfel darin 5–6 Min. unter gelegentlichem Wenden goldbraun anbraten, bis sie von aussen Farbe haben und durchgegart sind.",
      "Karotten in dünne Scheiben und Zwiebeln in Streifen schneiden, zum Fleisch in die Pfanne geben.",
      "8–10 Min. bei mittlerer Hitze mitbraten, bis die Karotten weich, aber noch leicht bissfest sind. Mit Salz und Pfeffer abschmecken und mit dem Reis vermischen oder daneben servieren.",
    ],
  },
  {
    id: 7, name: "Kartoffel-Gemüse-Pfanne mit Ei", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 5, kcal: 440, time: 30,
    ingredients: [
      { productId: 13, amount: 400, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 28, amount: 150, unit: "g" },
      { productId: 1, amount: 2, unit: "Stk" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Kartoffeln schälen (oder mit Schale lassen, wenn gewünscht) und in 1,5 cm grosse Würfel schneiden.",
      "Öl in einer grossen Pfanne bei mittlerer Hitze erhitzen, Kartoffelwürfel dazugeben.",
      "15 Min. unter gelegentlichem Wenden braten, bis sie aussen goldbraun und innen weich sind. Geduld zahlt sich hier aus — zu häufiges Wenden verhindert die Bräunung.",
      "Zwiebeln und Brokkoliröschen dazugeben und weitere 8 Min. mitbraten, bis der Brokkoli eine sattgrüne Farbe annimmt und leicht weich, aber noch bissfest ist.",
      "Eier direkt über das Gemüse in die Pfanne aufschlagen, verteilen und bei kleiner Hitze 3–4 Min. mit Deckel stocken lassen, bis das Eiweiss fest ist.",
    ],
  },
  {
    id: 8, name: "Reis-Gemüse-Bowl", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 4, kcal: 450, time: 25,
    ingredients: [
      { productId: 11, amount: 150, unit: "g" },
      { productId: 38, amount: 150, unit: "g" },
      { productId: 27, amount: 100, unit: "g" },
      { productId: 23, amount: 100, unit: "g" },
      { productId: 43, amount: 20, unit: "ml" },
    ],
    steps: [
      "Reis nach Packungsanweisung kochen und etwas auskühlen lassen.",
      "Kichererbsen in ein Sieb geben und unter fliessendem Wasser kurz abspülen, dann gut abtropfen lassen.",
      "Gurken längs vierteln und in feine Streifen schneiden. Karotten ebenfalls in feine Streifen oder Stifte schneiden.",
      "Reis als Basis in zwei Schüsseln verteilen.",
      "Kichererbsen, Gurken- und Karottenstreifen darauf anrichten und mit Sojasauce beträufeln. Bei Bedarf vor dem Servieren leicht durchmischen.",
    ],
  },
  {
    id: 9, name: "Kartoffel-Käse-Auflauf", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 3, budgetScore: 4, kcal: 540, time: 45,
    ingredients: [
      { productId: 13, amount: 500, unit: "g" },
      { productId: 4, amount: 150, unit: "ml" },
      { productId: 6, amount: 100, unit: "g" },
      { productId: 21, amount: 80, unit: "g" },
      { productId: 46, amount: 2, unit: "g" },
    ],
    steps: [
      "Ofen auf 200°C vorheizen. Eine Auflaufform leicht einfetten oder mit Backpapier auslegen.",
      "Kartoffeln schälen und mit einem Sparschäler oder Messer in möglichst dünne, gleichmässige Scheiben schneiden (je dünner, desto schneller und gleichmässiger garen sie).",
      "Zwiebeln in feine Ringe schneiden.",
      "Kartoffelscheiben und Zwiebelringe lagenweise in die Form schichten, dabei jede Lage leicht salzen.",
      "Sahne gleichmässig darübergiessen, sodass sie zwischen die Lagen sickert, Käse darüberstreuen und 30 Min. backen, bis die Kartoffeln mit einem Messer weich durchstechbar sind und die Oberfläche goldbraun ist.",
    ],
  },
  {
    id: 10, name: "Apfel-Hafer-Pfannkuchen", slot: ["Frühstück", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 5, kcal: 380, time: 20,
    ingredients: [
      { productId: 14, amount: 80, unit: "g" },
      { productId: 1, amount: 2, unit: "Stk" },
      { productId: 2, amount: 150, unit: "ml" },
      { productId: 51, amount: 200, unit: "g" },
    ],
    steps: [
      "Haferflocken, Eier und Milch in einer Schüssel gründlich verrühren und 5 Min. stehen lassen, damit die Flocken etwas aufquellen — das macht den Teig stabiler.",
      "Apfel waschen, entkernen und fein reiben oder in kleine Würfel schneiden.",
      "Apfelstücke unter den Teig heben und gut vermischen.",
      "Eine Pfanne bei mittlerer Hitze mit wenig Öl erhitzen. Pro Pfannkuchen 2–3 Esslöffel Teig in die Pfanne geben und leicht verteilen.",
      "3–4 Min. pro Seite goldbraun braten, bis sich die Oberfläche fest anfühlt und sich der Pfannkuchen leicht lösen lässt, dann wenden. Mit dem restlichen Teig wiederholen.",
    ],
  },
  {
    id: 11, name: "Linsen-Eintopf", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 5, kcal: 410, time: 35,
    ingredients: [
      { productId: 39, amount: 200, unit: "g" },
      { productId: 23, amount: 150, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 24, amount: 200, unit: "g" },
      { productId: 49, amount: 2, unit: "g" },
    ],
    steps: [
      "Zwiebeln fein würfeln, Karotten in kleine Scheiben oder Würfel schneiden.",
      "Öl in einem Topf bei mittlerer Hitze erwärmen, Zwiebeln und Karotten darin 5 Min. andünsten, bis die Zwiebeln glasig werden.",
      "Linsen kurz unter fliessendem Wasser abspülen und dazugeben, mit Currypulver bestäuben und kurz mitrösten, damit sich das Aroma entfaltet.",
      "Tomaten dazugeben und mit Wasser auffüllen, bis alles etwa 2 cm bedeckt ist. Zum Kochen bringen.",
      "20–25 Min. bei kleiner Hitze köcheln lassen, dabei gelegentlich umrühren und bei Bedarf Wasser nachgiessen, bis die Linsen weich, aber nicht zerfallen sind. Mit Salz abschmecken.",
    ],
  },
  {
    id: 12, name: "Thunfisch-Nudelsalat", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 3, budgetScore: 4, kcal: 460, time: 20,
    ingredients: [
      { productId: 12, amount: 200, unit: "g" },
      { productId: 35, amount: 160, unit: "g" },
      { productId: 27, amount: 100, unit: "g" },
      { productId: 45, amount: 40, unit: "g" },
      { productId: 42, amount: 10, unit: "ml" },
    ],
    steps: [
      "Nudeln in Salzwasser nach Packungsanweisung kochen, abtropfen lassen und mit kaltem Wasser abschrecken, damit sie nicht weiter garen und nicht zusammenkleben.",
      "Gurken in kleine Würfel schneiden.",
      "Thunfisch abtropfen lassen und mit einer Gabel etwas auflockern.",
      "Nudeln, Gurkenwürfel und Thunfisch in einer Schüssel vermischen.",
      "Mayonnaise und Essig dazugeben, alles gut durchmischen, mit Salz und Pfeffer abschmecken. Am besten 10 Min. im Kühlschrank durchziehen lassen, bevor er serviert wird.",
    ],
  },
  {
    id: 13, name: "Hackfleisch-Pfanne mit Reis", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 3, budgetScore: 4, kcal: 540, time: 25,
    ingredients: [
      { productId: 32, amount: 300, unit: "g" },
      { productId: 11, amount: 150, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 24, amount: 200, unit: "g" },
      { productId: 48, amount: 2, unit: "g" },
    ],
    steps: [
      "Reis nach Packungsanweisung kochen.",
      "Zwiebeln fein würfeln und in einer Pfanne mit etwas Öl bei mittlerer Hitze 3 Min. andünsten, bis sie glasig sind.",
      "Hackfleisch dazugeben und mit einem Pfannenwender zerkrümeln. 6–8 Min. unter Rühren anbraten, bis es krümelig und durchgebraten ist (keine rosa Stellen mehr).",
      "Tomaten dazugeben, mit Paprikapulver würzen und gut verrühren.",
      "10 Min. bei kleiner Hitze köcheln lassen, bis sich eine Sauce bildet. Mit Salz und Pfeffer abschmecken und mit dem Reis servieren.",
    ],
  },
  {
    id: 14, name: "Vollkornbrot mit Avocado und Ei", slot: ["Frühstück"],
    portions: 1, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 4, kcal: 360, time: 10,
    ingredients: [
      { productId: 15, amount: 80, unit: "g" },
      { productId: 53, amount: 80, unit: "g" },
      { productId: 1, amount: 2, unit: "Stk" },
      { productId: 46, amount: 1, unit: "g" },
    ],
    steps: [
      "Eier in einen Topf mit kochendem Wasser geben und 7 Min. köcheln lassen für ein Ei mit festem Eiweiss und leicht cremigem Kern.",
      "Eier sofort unter kaltem Wasser abschrecken, damit sie sich leichter schälen lassen, dann schälen und längs halbieren.",
      "Avocado halbieren, Kern entfernen, das Fruchtfleisch mit einem Löffel herauslösen.",
      "Avocado in einer Schüssel mit einer Gabel zu einer groben Paste zerdrücken, salzen.",
      "Avocadocreme auf dem Brot verteilen und die Eihälften darauf anrichten.",
    ],
  },
  {
    id: 15, name: "Quinoa-Bowl mit Gemüse", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 3, kcal: 430, time: 25,
    ingredients: [
      { productId: 17, amount: 150, unit: "g" },
      { productId: 28, amount: 150, unit: "g" },
      { productId: 26, amount: 100, unit: "g" },
      { productId: 53, amount: 80, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Quinoa unter fliessendem Wasser kurz abspülen (entfernt den leicht bitteren natürlichen Überzug) und nach Packungsanweisung in Salzwasser kochen, meist 12–15 Min.",
      "Brokkoli in kleine Röschen teilen und in wenig Wasser oder im Dampf 4–5 Min. dünsten, bis er weich, aber noch knackig ist.",
      "Paprika in feine Streifen schneiden.",
      "Avocado in Würfel schneiden.",
      "Quinoa mit Brokkoli, Paprika und Avocado in einer Schüssel vermischen, mit Öl beträufeln und mit Salz und Pfeffer abschmecken.",
    ],
  },
  {
    id: 16, name: "Tofu-Gemüse-Pfanne", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 4, kcal: 380, time: 20,
    ingredients: [
      { productId: 37, amount: 250, unit: "g" },
      { productId: 28, amount: 150, unit: "g" },
      { productId: 26, amount: 100, unit: "g" },
      { productId: 43, amount: 30, unit: "ml" },
      { productId: 41, amount: 15, unit: "ml" },
    ],
    steps: [
      "Tofu aus der Verpackung nehmen, mit einem Küchenpapier gut trocken tupfen (entscheidend, damit er beim Braten knusprig wird statt zu dampfen) und in Würfel schneiden.",
      "Öl in einer Pfanne stark erhitzen, Tofuwürfel darin von allen Seiten 5–6 Min. anbraten, bis sie goldbraun und knusprig sind, dabei nicht zu oft wenden.",
      "Brokkoli in kleine Röschen teilen, Paprika in Streifen schneiden.",
      "Beides zum Tofu in die Pfanne geben und 6–8 Min. mitbraten, bis das Gemüse weich, aber noch bissfest ist.",
      "Mit Sojasauce abschmecken, kurz durchschwenken, damit alles gleichmässig überzogen ist, und servieren.",
    ],
  },
  {
    id: 17, name: "Käse-Tortilla-Wrap", slot: ["Mittag", "Abend"],
    portions: 1, style: ["Standard", "Vegetarisch"],
    healthScore: 3, budgetScore: 4, kcal: 410, time: 10,
    ingredients: [
      { productId: 18, amount: 100, unit: "g" },
      { productId: 6, amount: 60, unit: "g" },
      { productId: 27, amount: 60, unit: "g" },
      { productId: 26, amount: 50, unit: "g" },
    ],
    steps: [
      "Tortilla in einer trockenen Pfanne bei mittlerer Hitze von beiden Seiten je ca. 20 Sek. erwärmen, bis sie weich und biegsam ist.",
      "Käse in dünne Scheiben oder Streifen schneiden, Gurke und Paprika in feine Streifen.",
      "Käse, Gurken- und Paprikastreifen mittig auf die Tortilla verteilen, dabei an den Rändern etwas Platz lassen.",
      "Die untere und obere Kante leicht nach innen einklappen, dann von einer Seite straff aufrollen.",
      "Den fertigen Wrap mit der Nahtseite nach unten noch 1–2 Min. von beiden Seiten in der Pfanne anbraten, bis er aussen leicht knusprig ist und der Käse innen schmilzt.",
    ],
  },
  {
    id: 18, name: "Pilz-Risotto (Reis-Variante)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 3, budgetScore: 4, kcal: 470, time: 35,
    ingredients: [
      { productId: 11, amount: 180, unit: "g" },
      { productId: 30, amount: 200, unit: "g" },
      { productId: 21, amount: 80, unit: "g" },
      { productId: 6, amount: 60, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Zwiebeln fein würfeln. Öl in einem Topf bei mittlerer Hitze erhitzen und Zwiebeln darin 3 Min. glasig dünsten.",
      "Reis dazugeben und 1–2 Min. mitrösten, bis er leicht glasig wird — das hilft ihm später, die Flüssigkeit besser aufzunehmen.",
      "Nach und nach heisses Wasser (in 3–4 Portionen, insgesamt ca. 500 ml) zugeben, jeweils fast vollständig einköcheln lassen, bevor die nächste Portion folgt, und dabei regelmässig umrühren. Dieser Vorgang dauert etwa 18–20 Min., bis der Reis cremig und weich, aber nicht matschig ist.",
      "Parallel Pilze in Scheiben schneiden und in einer separaten Pfanne mit etwas Öl 5–6 Min. anbraten, bis sie Farbe annehmen und ihre Flüssigkeit abgegeben haben.",
      "Pilze unter den fertigen Reis heben, mit Käse bestreuen und kurz ziehen lassen, bis der Käse leicht schmilzt.",
    ],
  },
  {
    id: 19, name: "Bohnen-Eintopf mit Speck", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 3, budgetScore: 4, kcal: 480, time: 30,
    ingredients: [
      { productId: 40, amount: 250, unit: "g" },
      { productId: 34, amount: 80, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 24, amount: 200, unit: "g" },
    ],
    steps: [
      "Speck in feine Streifen schneiden und in einem Topf bei mittlerer Hitze ohne zusätzliches Fett knusprig auslassen (3–4 Min.), bis er kross ist.",
      "Zwiebeln fein würfeln, dazugeben und 3 Min. im Speckfett mitdünsten, bis sie glasig sind.",
      "Bohnen abtropfen lassen (falls aus der Dose) und dazugeben, kurz mit anbraten.",
      "Tomaten dazugeben und gut verrühren.",
      "15–20 Min. bei kleiner Hitze köcheln lassen, bis sich eine sämige Sauce bildet, dabei gelegentlich umrühren. Mit Salz und Pfeffer abschmecken.",
    ],
  },
  {
    id: 20, name: "Lachs mit Ofenkartoffeln", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Proteinreich"],
    healthScore: 5, budgetScore: 2, kcal: 540, time: 35,
    ingredients: [
      { productId: 36, amount: 250, unit: "g" },
      { productId: 13, amount: 400, unit: "g" },
      { productId: 50, amount: 100, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Ofen auf 200°C vorheizen. Kartoffeln waschen und in Spalten schneiden.",
      "Mit Öl, Salz und Pfeffer vermischen und auf einem Backblech verteilen.",
      "25 Min. backen, bis sie fast weich sind.",
      "Lachsfilets mit Salz und Pfeffer würzen und mit etwas Zitronensaft beträufeln.",
      "Kartoffeln zur Seite schieben, Lachs auf das gleiche Blech legen und beides zusammen weitere 12–15 Min. backen, bis der Lachs innen noch saftig, aber durchgegart ist (er sollte sich mit einer Gabel leicht in Flocken teilen lassen).",
    ],
  },
  {
    id: 21, name: "Rindfleisch-Gemüse-Pfanne", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Proteinreich"],
    healthScore: 4, budgetScore: 2, kcal: 510, time: 25,
    ingredients: [
      { productId: 33, amount: 300, unit: "g" },
      { productId: 26, amount: 100, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 43, amount: 20, unit: "ml" },
    ],
    steps: [
      "Rindfleisch gegen die Faser in dünne Streifen schneiden (das macht es zarter beim Kauen).",
      "Eine Pfanne ohne Öl stark erhitzen, bis sie richtig heiss ist. Etwas Öl zugeben und das Fleisch portionsweise 2–3 Min. scharf anbraten, bis es Farbe hat, dann herausnehmen — nicht zu lange braten, sonst wird es zäh.",
      "Zwiebeln und Paprika in Streifen schneiden und in derselben Pfanne 4–5 Min. andünsten, bis sie weich sind.",
      "Fleisch zurück in die Pfanne geben.",
      "Mit Sojasauce ablöschen, alles 1–2 Min. unter Rühren erhitzen, bis es gut vermischt und heiss ist, dann sofort servieren.",
    ],
  },
  {
    id: 22, name: "Couscous-Salat mit Kichererbsen", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 5, kcal: 400, time: 15,
    ingredients: [
      { productId: 16, amount: 150, unit: "g" },
      { productId: 38, amount: 150, unit: "g" },
      { productId: 24, amount: 150, unit: "g" },
      { productId: 27, amount: 100, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Couscous in eine Schüssel geben und mit der gleichen Menge kochend heissem Wasser übergiessen.",
      "Mit einem Deckel oder Teller abdecken und 5 Min. quellen lassen.",
      "Mit einer Gabel auflockern, damit keine Klumpen entstehen, und etwas abkühlen lassen.",
      "Tomaten und Gurken in kleine Würfel schneiden, Kichererbsen abtropfen lassen.",
      "Alle Zutaten mit dem Couscous vermengen, mit Öl beträufeln, salzen und pfeffern.",
    ],
  },
  {
    id: 23, name: "Käse-Omelette mit Vollkornbrot", slot: ["Frühstück", "Abend"],
    portions: 1, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 3, budgetScore: 4, kcal: 420, time: 12,
    ingredients: [
      { productId: 1, amount: 2, unit: "Stk" },
      { productId: 6, amount: 40, unit: "g" },
      { productId: 15, amount: 60, unit: "g" },
    ],
    steps: [
      "Eier in einer Schüssel mit einer Prise Salz gründlich verquirlen, bis sie schaumig sind.",
      "Etwas Öl in einer kleinen Pfanne bei mittlerer Hitze erhitzen, Eier hineingiessen.",
      "2 Min. stocken lassen, bis der Rand fest und die Mitte noch leicht flüssig ist.",
      "Käse über die Hälfte streuen und das Omelette mit einem Pfannenwender zusammenklappen, sodass der Käse innen schmilzt.",
      "Mit einer Scheibe Vollkornbrot servieren.",
    ],
  },
  {
    id: 24, name: "Joghurt mit Apfel und Haferflocken", slot: ["Frühstück"],
    portions: 1, style: ["Standard", "Vegetarisch"],
    healthScore: 5, budgetScore: 5, kcal: 320, time: 5,
    ingredients: [
      { productId: 5, amount: 200, unit: "g" },
      { productId: 51, amount: 150, unit: "g" },
      { productId: 14, amount: 30, unit: "g" },
    ],
    steps: [
      "Apfel waschen, vierteln, entkernen und in kleine Stücke schneiden.",
      "Joghurt in eine Schale geben und glattrühren.",
      "Apfelstücke darauf verteilen.",
      "Haferflocken zum Schluss darüberstreuen, damit sie ihren Biss behalten, und sofort servieren.",
    ],
  },
  {
    id: 25, name: "Pizza vom Blech", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 2, budgetScore: 4, kcal: 580, time: 30,
    ingredients: [
      { productId: 19, amount: 250, unit: "g" },
      { productId: 25, amount: 80, unit: "ml" },
      { productId: 6, amount: 100, unit: "g" },
      { productId: 30, amount: 100, unit: "g" },
    ],
    steps: [
      "Ofen auf 220°C vorheizen, damit er beim Backen die volle Hitze hat.",
      "Pizzateig auf einem mit Backpapier ausgelegten Blech gleichmässig dünn ausrollen oder mit den Händen ausziehen.",
      "Tomatenmark mit einem Löffelrücken gleichmässig auf dem Teig verteilen, dabei einen kleinen Rand frei lassen.",
      "Pilze in dünne Scheiben schneiden und auf der Pizza verteilen, Käse darüberstreuen.",
      "12–15 Min. backen, bis der Rand goldbraun und der Käse vollständig geschmolzen und leicht gebräunt ist.",
    ],
  },
  {
    id: 26, name: "Spinat-Käse-Omelette", slot: ["Mittag", "Abend"],
    portions: 1, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 4, budgetScore: 4, kcal: 350, time: 12,
    ingredients: [
      { productId: 1, amount: 3, unit: "Stk" },
      { productId: 29, amount: 80, unit: "g" },
      { productId: 6, amount: 40, unit: "g" },
    ],
    steps: [
      "Spinat grob hacken, falls die Blätter sehr gross sind.",
      "Etwas Öl in einer Pfanne bei mittlerer Hitze erwärmen, Spinat dazugeben und 1–2 Min. zusammenfallen lassen, bis er weich ist.",
      "Eier verquirlen, salzen und über den Spinat in die Pfanne geben.",
      "Bei mittlerer Hitze 2–3 Min. stocken lassen, bis der Rand fest ist.",
      "Käse darüberstreuen, zusammenklappen und kurz ziehen lassen, bis der Käse innen schmilzt.",
    ],
  },
  {
    id: 27, name: "Bratkartoffeln mit Speck und Ei", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 3, budgetScore: 4, kcal: 520, time: 30,
    ingredients: [
      { productId: 13, amount: 400, unit: "g" },
      { productId: 34, amount: 80, unit: "g" },
      { productId: 1, amount: 2, unit: "Stk" },
      { productId: 21, amount: 50, unit: "g" },
    ],
    steps: [
      "Kartoffeln am besten vorgekocht (oder gut gewaschen roh) in dünne Scheiben schneiden.",
      "Speck in einer Pfanne bei mittlerer Hitze auslassen, bis er knusprig ist und Fett abgibt, dann etwas zur Seite schieben.",
      "Kartoffelscheiben im Speckfett verteilen und 10–12 Min. unter gelegentlichem Wenden braten, bis sie goldbraun und knusprig sind.",
      "Zwiebeln in feine Ringe schneiden, dazugeben und 3–4 Min. mitbraten, bis sie weich werden.",
      "Eier direkt über die Kartoffeln aufschlagen, verteilen und bei kleiner Hitze 3–4 Min. stocken lassen, bis sie die gewünschte Festigkeit haben.",
    ],
  },
  {
    id: 28, name: "Gemüse-Curry mit Reis", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 4, kcal: 460, time: 30,
    ingredients: [
      { productId: 11, amount: 150, unit: "g" },
      { productId: 28, amount: 150, unit: "g" },
      { productId: 23, amount: 100, unit: "g" },
      { productId: 21, amount: 80, unit: "g" },
      { productId: 49, amount: 3, unit: "g" },
      { productId: 4, amount: 100, unit: "ml" },
    ],
    steps: [
      "Reis nach Packungsanweisung kochen.",
      "Zwiebeln fein würfeln und in einem Topf mit etwas Öl bei mittlerer Hitze 3 Min. andünsten.",
      "Karotten in Scheiben und Brokkoli in Röschen schneiden, dazugeben.",
      "Mit Currypulver bestäuben und 1 Min. mitrösten, damit das Gewürz sein Aroma entfaltet, dann 5 Min. weiterbraten, bis das Gemüse leicht weich wird.",
      "Sahne dazugeben, alles gut verrühren und 8–10 Min. bei kleiner Hitze köcheln lassen, bis die Sauce leicht eindickt und das Gemüse gar ist. Mit Salz abschmecken und mit Reis servieren.",
    ],
  },
];

// Neue Rezepte 29-58, ausführliche Schritt-für-Schritt-Anleitungen
const NEW_RECIPES = [
  {
    id: 29, name: "Shakshuka", slot: ["Frühstück", "Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 4, kcal: 380, time: 25,
    ingredients: [
      { productId: 24, amount: 400, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 26, amount: 100, unit: "g" },
      { productId: 22, amount: 10, unit: "g" },
      { productId: 1, amount: 4, unit: "Stk" },
      { productId: 48, amount: 2, unit: "g" },
    ],
    steps: [
      "Zwiebeln fein würfeln und Paprika in Streifen schneiden. In einer grossen Pfanne mit etwas Öl bei mittlerer Hitze 5 Min. andünsten, bis die Zwiebeln glasig sind.",
      "Knoblauch dazupressen und kurz mitbraten, dann die Tomaten dazugeben und mit Paprikapulver, Salz und Pfeffer würzen.",
      "Die Sauce bei kleiner Hitze 10 Min. köcheln lassen, bis sie eindickt, dabei gelegentlich umrühren.",
      "Mit einem Löffel 4 kleine Vertiefungen in die Sauce drücken und je ein Ei hineingleiten lassen.",
      "Deckel auflegen und 6–8 Min. bei kleiner Hitze garen, bis das Eiweiss fest und das Eigelb noch leicht cremig ist. Direkt aus der Pfanne mit Brot servieren.",
    ],
  },
  {
    id: 30, name: "Griechischer Salat mit Fetastil-Käse", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 5, budgetScore: 3, kcal: 340, time: 15,
    ingredients: [
      { productId: 24, amount: 250, unit: "g" },
      { productId: 27, amount: 200, unit: "g" },
      { productId: 21, amount: 50, unit: "g" },
      { productId: 6, amount: 100, unit: "g" },
      { productId: 41, amount: 30, unit: "ml" },
      { productId: 42, amount: 10, unit: "ml" },
    ],
    steps: [
      "Tomaten in Spalten und Gurken in halbe Scheiben schneiden, beides in eine grosse Schüssel geben.",
      "Zwiebeln in feine Ringe schneiden und dazugeben.",
      "Käse in Würfel schneiden und über den Salat verteilen.",
      "Olivenöl und Essig verrühren, mit Salz und Pfeffer abschmecken und über den Salat geben.",
      "Vorsichtig durchmischen, damit der Käse nicht zerfällt, und sofort servieren.",
    ],
  },
  {
    id: 31, name: "Kartoffel-Lauch-Suppe", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 5, kcal: 360, time: 35,
    ingredients: [
      { productId: 13, amount: 400, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 4, amount: 100, unit: "ml" },
      { productId: 46, amount: 2, unit: "g" },
      { productId: 41, amount: 15, unit: "ml" },
    ],
    steps: [
      "Kartoffeln schälen und in 2 cm grosse Würfel schneiden. Zwiebeln fein hacken.",
      "Öl in einem Topf erhitzen, Zwiebeln darin 3–4 Min. glasig dünsten.",
      "Kartoffeln dazugeben, mit Wasser auffüllen, bis alles bedeckt ist, salzen und zum Kochen bringen.",
      "Bei mittlerer Hitze 20–25 Min. köcheln, bis die Kartoffeln weich sind.",
      "Mit einem Stabmixer fein pürieren, Sahne einrühren, nochmals kurz erwärmen und mit Pfeffer abschmecken.",
    ],
  },
  {
    id: 32, name: "Hähnchen-Curry mit Kokos-Note (Sahne)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 4, budgetScore: 3, kcal: 520, time: 30,
    ingredients: [
      { productId: 31, amount: 300, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 23, amount: 100, unit: "g" },
      { productId: 49, amount: 4, unit: "g" },
      { productId: 4, amount: 150, unit: "ml" },
      { productId: 11, amount: 150, unit: "g" },
    ],
    steps: [
      "Reis nach Packungsanweisung kochen.",
      "Hähnchenfleisch in mundgerechte Stücke schneiden. Zwiebeln fein würfeln, Karotten in dünne Scheiben schneiden.",
      "Öl in einer Pfanne erhitzen, Hähnchen darin 5–6 Min. rundherum goldbraun anbraten und herausnehmen.",
      "Zwiebeln und Karotten in derselben Pfanne 4–5 Min. andünsten, Currypulver dazugeben und kurz mitrösten, bis es duftet.",
      "Hähnchen zurück in die Pfanne geben, Sahne dazugiessen und 8–10 Min. bei kleiner Hitze köcheln, bis die Sauce leicht eindickt. Mit Reis servieren.",
    ],
  },
  {
    id: 33, name: "Falafel-Bowl mit Joghurtsauce", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 4, kcal: 460, time: 30,
    ingredients: [
      { productId: 38, amount: 300, unit: "g" },
      { productId: 22, amount: 10, unit: "g" },
      { productId: 48, amount: 2, unit: "g" },
      { productId: 5, amount: 150, unit: "g" },
      { productId: 27, amount: 100, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Kichererbsen abtropfen lassen und mit Knoblauch und Paprikapulver in einer Schüssel grob zerdrücken (mit einer Gabel oder einem Kartoffelstampfer), bis eine klebrige Masse entsteht.",
      "Aus der Masse 8 kleine Bällchen formen und flach drücken.",
      "Öl in einer Pfanne erhitzen und die Falafel darin von beiden Seiten je 4–5 Min. goldbraun und knusprig braten.",
      "Gurken klein würfeln und mit dem Joghurt verrühren, salzen.",
      "Falafel mit der Joghurtsauce und den Gurkenwürfeln in einer Bowl anrichten.",
    ],
  },
  {
    id: 34, name: "Minestrone (Gemüsesuppe mit Nudeln)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 5, budgetScore: 5, kcal: 380, time: 35,
    ingredients: [
      { productId: 21, amount: 80, unit: "g" },
      { productId: 23, amount: 100, unit: "g" },
      { productId: 24, amount: 300, unit: "g" },
      { productId: 40, amount: 150, unit: "g" },
      { productId: 12, amount: 80, unit: "g" },
    ],
    steps: [
      "Zwiebeln fein würfeln und Karotten in kleine Stücke schneiden.",
      "Öl in einem grossen Topf erhitzen, Zwiebeln und Karotten darin 5 Min. andünsten.",
      "Tomaten dazugeben, mit Wasser auffüllen (ca. 800 ml) und zum Kochen bringen.",
      "15 Min. köcheln lassen, dann die Bohnen und die Nudeln dazugeben.",
      "Weitere 10 Min. köcheln, bis die Nudeln gar sind. Mit Salz und Pfeffer abschmecken und heiss servieren.",
    ],
  },
  {
    id: 35, name: "Süsskartoffel-Pommes mit Quark-Dip", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 3, kcal: 400, time: 35,
    ingredients: [
      { productId: 13, amount: 500, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
      { productId: 54, amount: 200, unit: "g" },
      { productId: 46, amount: 2, unit: "g" },
      { productId: 49, amount: 1, unit: "g" },
    ],
    steps: [
      "Ofen auf 220°C vorheizen. Kartoffeln waschen und in dünne, gleichmässige Stifte schneiden (ca. 1 cm dick).",
      "Mit Öl, Salz und etwas Currypulver in einer Schüssel vermischen, sodass alle Stifte bedeckt sind.",
      "Auf einem mit Backpapier ausgelegten Blech in einer Schicht verteilen, damit sie knusprig werden statt zu dämpfen.",
      "20–25 Min. backen, nach der Hälfte der Zeit einmal wenden, bis sie goldbraun und knusprig sind.",
      "Für den Dip Magerquark mit Salz und etwas Wasser glatt rühren und zu den Pommes servieren.",
    ],
  },
  {
    id: 36, name: "Bulgur-Salat mit Kräutern (Couscous-Variante)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 5, budgetScore: 5, kcal: 380, time: 20,
    ingredients: [
      { productId: 16, amount: 180, unit: "g" },
      { productId: 24, amount: 200, unit: "g" },
      { productId: 27, amount: 150, unit: "g" },
      { productId: 21, amount: 50, unit: "g" },
      { productId: 50, amount: 50, unit: "g" },
      { productId: 41, amount: 25, unit: "ml" },
    ],
    steps: [
      "Couscous mit der gleichen Menge kochend heissem Wasser in einer Schüssel übergiessen, mit einem Deckel oder Teller abdecken und 5 Min. quellen lassen.",
      "Mit einer Gabel auflockern, damit keine Klumpen entstehen, und abkühlen lassen.",
      "Tomaten und Gurken in kleine Würfel schneiden, Zwiebeln fein hacken.",
      "Zitrone auspressen und den Saft mit dem Öl verrühren.",
      "Alle Zutaten mit dem Couscous vermengen, mit der Zitronen-Öl-Mischung beträufeln, salzen und pfeffern. Vor dem Servieren am besten 10 Min. durchziehen lassen.",
    ],
  },
  {
    id: 37, name: "Ofengemüse mit Halloumi-Stil-Käse", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 3, kcal: 420, time: 35,
    ingredients: [
      { productId: 26, amount: 200, unit: "g" },
      { productId: 28, amount: 200, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 6, amount: 150, unit: "g" },
      { productId: 41, amount: 30, unit: "ml" },
    ],
    steps: [
      "Ofen auf 200°C vorheizen. Paprika und Brokkoli in mundgerechte Stücke schneiden, Zwiebeln in Spalten.",
      "Gemüse auf einem Blech verteilen, mit Öl, Salz und Pfeffer vermischen.",
      "15 Min. im Ofen vorbacken.",
      "Käse in dicke Scheiben schneiden, kurz in einer Pfanne ohne Öl von beiden Seiten goldbraun anbraten (er bringt genug Fett selbst mit).",
      "Gemüse aus dem Ofen nehmen, Käsescheiben darauf verteilen und alles zusammen servieren.",
    ],
  },
  {
    id: 38, name: "Linsen-Bolognese mit Nudeln", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 5, kcal: 460, time: 35,
    ingredients: [
      { productId: 39, amount: 200, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 23, amount: 80, unit: "g" },
      { productId: 24, amount: 300, unit: "g" },
      { productId: 25, amount: 50, unit: "ml" },
      { productId: 12, amount: 200, unit: "g" },
    ],
    steps: [
      "Zwiebeln und Karotten fein würfeln. Öl in einem Topf erhitzen und beides 5 Min. andünsten.",
      "Linsen dazugeben, kurz mitrösten, dann Tomaten und Tomatenmark einrühren.",
      "Mit etwas Wasser auffüllen, sodass alles knapp bedeckt ist, und zum Kochen bringen.",
      "20–25 Min. bei kleiner Hitze köcheln lassen, bis die Linsen weich sind, dabei gelegentlich umrühren und bei Bedarf Wasser nachgiessen.",
      "Parallel die Nudeln nach Packungsanweisung kochen, abtropfen lassen und mit der Linsensauce servieren.",
    ],
  },
  {
    id: 39, name: "Putenstreifen süss-sauer mit Reis", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 3, budgetScore: 3, kcal: 500, time: 25,
    ingredients: [
      { productId: 31, amount: 300, unit: "g" },
      { productId: 26, amount: 150, unit: "g" },
      { productId: 43, amount: 30, unit: "ml" },
      { productId: 42, amount: 15, unit: "ml" },
      { productId: 8, amount: 20, unit: "g" },
      { productId: 11, amount: 150, unit: "g" },
    ],
    steps: [
      "Reis nach Packungsanweisung kochen.",
      "Fleisch in dünne Streifen schneiden, Paprika ebenfalls in Streifen.",
      "Öl in einer Pfanne stark erhitzen, Fleisch darin 4–5 Min. scharf anbraten, bis es Farbe bekommt.",
      "Paprika dazugeben und 3 Min. mitbraten.",
      "Sojasauce, Essig und Zucker verrühren, in die Pfanne geben und alles 2–3 Min. unter Rühren köcheln lassen, bis die Sauce leicht glänzt. Mit Reis servieren.",
    ],
  },
  {
    id: 40, name: "Rührei mit Speck und Brot", slot: ["Frühstück"],
    portions: 1, style: ["Standard", "Proteinreich"],
    healthScore: 3, budgetScore: 4, kcal: 420, time: 12,
    ingredients: [
      { productId: 1, amount: 3, unit: "Stk" },
      { productId: 34, amount: 50, unit: "g" },
      { productId: 15, amount: 60, unit: "g" },
    ],
    steps: [
      "Speck in einer kalten Pfanne auslegen und langsam erhitzen, sodass das Fett austritt; 3–4 Min. knusprig braten und auf einen Teller legen.",
      "Eier in einer Schüssel verquirlen und leicht salzen.",
      "Die Eier in das verbleibende Speckfett in der Pfanne geben.",
      "Bei kleiner bis mittlerer Hitze mit einem Pfannenwender stetig durchziehen, bis sie cremig-stockend sind (nicht zu lange braten, sonst werden sie trocken).",
      "Rührei zusammen mit dem Speck und einer Scheibe Brot servieren.",
    ],
  },
  {
    id: 41, name: "Apfel-Zimt-Porridge", slot: ["Frühstück"],
    portions: 1, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 5, kcal: 360, time: 10,
    ingredients: [
      { productId: 14, amount: 50, unit: "g" },
      { productId: 2, amount: 200, unit: "ml" },
      { productId: 51, amount: 150, unit: "g" },
      { productId: 8, amount: 10, unit: "g" },
    ],
    steps: [
      "Apfel waschen, entkernen und in kleine Würfel schneiden.",
      "Milch in einem Topf erwärmen, Apfelwürfel dazugeben und 3 Min. mitköcheln, bis sie etwas weicher werden.",
      "Haferflocken einrühren und unter Rühren 3–4 Min. quellen lassen.",
      "Mit etwas Zucker süssen (nach Geschmack auch weglassen) und nochmals kurz durchziehen lassen.",
      "Warm servieren, nach Wunsch mit zusätzlichen Apfelstückchen garnieren.",
    ],
  },
  {
    id: 42, name: "Quark-Bowl mit Beeren-Alternative (Apfel/Banane)", slot: ["Frühstück"],
    portions: 1, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 4, kcal: 300, time: 5,
    ingredients: [
      { productId: 54, amount: 200, unit: "g" },
      { productId: 52, amount: 1, unit: "Stk" },
      { productId: 14, amount: 25, unit: "g" },
    ],
    steps: [
      "Magerquark in eine Schale geben und glatt rühren.",
      "Banane in Scheiben schneiden.",
      "Haferflocken über den Quark streuen.",
      "Bananenscheiben darauf verteilen und sofort servieren, solange die Flocken noch Biss haben.",
    ],
  },
  {
    id: 43, name: "Knuspriger Tofu auf Couscous mit Gemüse", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 4, kcal: 420, time: 25,
    ingredients: [
      { productId: 37, amount: 250, unit: "g" },
      { productId: 16, amount: 150, unit: "g" },
      { productId: 26, amount: 100, unit: "g" },
      { productId: 29, amount: 80, unit: "g" },
      { productId: 43, amount: 25, unit: "ml" },
    ],
    steps: [
      "Tofu mit einem Küchentuch trocken tupfen (wichtig, damit er beim Braten knusprig wird) und in Würfel schneiden.",
      "Couscous mit der gleichen Menge heissem Wasser übergiessen und 5 Min. quellen lassen, dann auflockern.",
      "Öl in einer Pfanne stark erhitzen, Tofuwürfel darin von allen Seiten 5–6 Min. goldbraun und knusprig braten.",
      "Paprika und Spinat dazugeben und 3 Min. mitbraten, bis der Spinat zusammenfällt.",
      "Mit Sojasauce ablöschen, kurz schwenken und über dem Couscous anrichten.",
    ],
  },
  {
    id: 44, name: "Kichererbsen-Curry (Chana Masala-Stil)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 5, kcal: 430, time: 30,
    ingredients: [
      { productId: 38, amount: 300, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 22, amount: 10, unit: "g" },
      { productId: 24, amount: 250, unit: "g" },
      { productId: 49, amount: 4, unit: "g" },
      { productId: 11, amount: 150, unit: "g" },
    ],
    steps: [
      "Reis nach Packungsanweisung kochen.",
      "Zwiebeln fein würfeln, Knoblauch dazupressen. Öl in einem Topf erhitzen und beides 4–5 Min. andünsten, bis die Zwiebeln glasig sind.",
      "Currypulver dazugeben und 30 Sekunden mitrösten, bis es intensiv duftet (das entfaltet das Aroma).",
      "Tomaten dazugeben und 5 Min. köcheln lassen, bis sich eine Sauce bildet.",
      "Kichererbsen abtropfen lassen, dazugeben und weitere 10 Min. köcheln, bis alles gut durchgezogen ist. Mit Reis servieren.",
    ],
  },
  {
    id: 45, name: "Gebackene Auberginen-Stil Pfanne (Zucchini & Tomaten)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 4, kcal: 360, time: 30,
    ingredients: [
      { productId: 24, amount: 300, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 30, amount: 150, unit: "g" },
      { productId: 6, amount: 80, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Zwiebeln fein würfeln, Pilze in Scheiben schneiden.",
      "Öl in einer Pfanne erhitzen, Zwiebeln 3 Min. andünsten, dann Pilze dazugeben und 5 Min. mitbraten, bis sie Flüssigkeit verlieren und leicht bräunen.",
      "Tomaten dazugeben, salzen und pfeffern, 10 Min. bei kleiner Hitze köcheln lassen.",
      "Käse darüberstreuen und Deckel auflegen, bis er geschmolzen ist (ca. 2–3 Min.).",
      "Direkt aus der Pfanne mit Brot oder Reis servieren.",
    ],
  },
  {
    id: 46, name: "Hähnchen-Gemüse-Spiesse (Pfannen-Variante)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 4, budgetScore: 3, kcal: 460, time: 25,
    ingredients: [
      { productId: 31, amount: 300, unit: "g" },
      { productId: 26, amount: 150, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
      { productId: 48, amount: 2, unit: "g" },
    ],
    steps: [
      "Hähnchenfleisch in 2 cm grosse Würfel schneiden, Paprika und Zwiebeln in ähnlich grosse Stücke.",
      "Fleisch in einer Schüssel mit Öl, Paprikapulver, Salz und Pfeffer vermischen und 10 Min. ziehen lassen (mehr Würze, falls Zeit vorhanden ist).",
      "Eine Pfanne stark erhitzen und das Fleisch darin 5–6 Min. rundherum anbraten, bis es durchgegart ist.",
      "Gemüse dazugeben und weitere 5 Min. mitbraten, bis es knackig-weich ist.",
      "Alles gut durchmischen und heiss servieren, z. B. mit Brot oder Reis.",
    ],
  },
  {
    id: 47, name: "Bircher-Müesli klassisch", slot: ["Frühstück"],
    portions: 1, style: ["Standard", "Vegetarisch"],
    healthScore: 5, budgetScore: 5, kcal: 340, time: 5,
    ingredients: [
      { productId: 14, amount: 40, unit: "g" },
      { productId: 2, amount: 100, unit: "ml" },
      { productId: 5, amount: 100, unit: "g" },
      { productId: 51, amount: 150, unit: "g" },
    ],
    steps: [
      "Apfel waschen und mit der Schale grob reiben (am besten kurz vor dem Essen, damit er nicht braun wird).",
      "Haferflocken mit Milch in einer Schüssel vermischen und 5 Min. quellen lassen (über Nacht im Kühlschrank wird es noch cremiger).",
      "Joghurt dazugeben und gut verrühren.",
      "Geriebenen Apfel unterheben und sofort servieren.",
    ],
  },
  {
    id: 48, name: "Vollkornbrot-Sandwich mit Käse und Gurke", slot: ["Frühstück", "Mittag"],
    portions: 1, style: ["Standard", "Vegetarisch"],
    healthScore: 3, budgetScore: 5, kcal: 380, time: 8,
    ingredients: [
      { productId: 15, amount: 100, unit: "g" },
      { productId: 6, amount: 60, unit: "g" },
      { productId: 27, amount: 60, unit: "g" },
      { productId: 44, amount: 10, unit: "g" },
    ],
    steps: [
      "Zwei Scheiben Brot dünn mit Senf bestreichen.",
      "Käse in dünne Scheiben schneiden und auf eine Brotscheibe legen.",
      "Gurke in feine Scheiben schneiden und darauf verteilen.",
      "Mit der zweiten Brotscheibe zudecken, leicht andrücken und diagonal halbieren.",
    ],
  },
  {
    id: 49, name: "Frittata mit Kartoffeln und Speck", slot: ["Frühstück", "Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 3, budgetScore: 4, kcal: 460, time: 30,
    ingredients: [
      { productId: 13, amount: 250, unit: "g" },
      { productId: 34, amount: 60, unit: "g" },
      { productId: 1, amount: 4, unit: "Stk" },
      { productId: 6, amount: 50, unit: "g" },
    ],
    steps: [
      "Kartoffeln in dünne Scheiben schneiden, in Salzwasser 8 Min. vorkochen, bis sie fast weich sind, dann abtropfen lassen.",
      "Speck in einer ofenfesten Pfanne knusprig auslassen, herausnehmen und beiseitestellen.",
      "Kartoffelscheiben im Speckfett 5 Min. anbraten, bis sie leicht bräunen.",
      "Eier verquirlen, mit Speck und Käse mischen, über die Kartoffeln in die Pfanne giessen.",
      "Bei kleiner Hitze 8–10 Min. mit Deckel stocken lassen, bis die Oberseite fast fest ist, dann in Stücke schneiden und servieren.",
    ],
  },
  {
    id: 50, name: "Asiatische Reisnudeln mit Gemüse (Reis-Basis)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 4, kcal: 440, time: 25,
    ingredients: [
      { productId: 11, amount: 180, unit: "g" },
      { productId: 28, amount: 150, unit: "g" },
      { productId: 23, amount: 100, unit: "g" },
      { productId: 21, amount: 80, unit: "g" },
      { productId: 43, amount: 30, unit: "ml" },
    ],
    steps: [
      "Reis nach Packungsanweisung kochen und abkühlen lassen (kalter, leicht trockener Reis brät besser).",
      "Brokkoli in kleine Röschen teilen, Karotten in dünne Streifen, Zwiebeln in Ringe schneiden.",
      "Öl in einer grossen Pfanne oder einem Wok stark erhitzen, Gemüse darin 4–5 Min. unter ständigem Rühren anbraten, bis es knackig-weich ist.",
      "Reis dazugeben und 3 Min. mitbraten, dabei gut durchmischen, damit er nicht klumpt.",
      "Mit Sojasauce abschmecken, gut durchschwenken und sofort servieren.",
    ],
  },
  {
    id: 51, name: "Rindfleisch-Wraps mit Gemüse", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Proteinreich"],
    healthScore: 3, budgetScore: 2, kcal: 540, time: 25,
    ingredients: [
      { productId: 33, amount: 250, unit: "g" },
      { productId: 18, amount: 150, unit: "g" },
      { productId: 26, amount: 100, unit: "g" },
      { productId: 27, amount: 80, unit: "g" },
      { productId: 45, amount: 40, unit: "g" },
    ],
    steps: [
      "Rindfleisch in dünne Streifen schneiden, Paprika und Gurke ebenfalls in Streifen.",
      "Öl in einer Pfanne stark erhitzen, Fleisch darin 3–4 Min. scharf anbraten, bis es Farbe hat, dann herausnehmen.",
      "Tortillas kurz in der trockenen Pfanne von beiden Seiten je 20–30 Sek. erwärmen, bis sie weich und biegsam sind.",
      "Tortillas mit Mayonnaise bestreichen, Fleisch sowie Paprika- und Gurkenstreifen darauf verteilen.",
      "Fest aufrollen (Enden nach innen klappen, dann rollen) und quer halbieren.",
    ],
  },
  {
    id: 52, name: "Lachs-Couscous-Bowl mit Zitrone", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Proteinreich"],
    healthScore: 5, budgetScore: 2, kcal: 500, time: 25,
    ingredients: [
      { productId: 36, amount: 250, unit: "g" },
      { productId: 16, amount: 150, unit: "g" },
      { productId: 29, amount: 100, unit: "g" },
      { productId: 50, amount: 100, unit: "g" },
      { productId: 41, amount: 20, unit: "ml" },
    ],
    steps: [
      "Couscous mit der gleichen Menge heissem Wasser übergiessen und 5 Min. quellen lassen, dann mit einer Gabel auflockern.",
      "Lachs mit Salz und Pfeffer würzen.",
      "Öl in einer Pfanne erhitzen, Lachs darauf bei mittlerer Hitze 3–4 Min. pro Seite braten, bis er aussen leicht knusprig und innen gar ist.",
      "Spinat kurz in der gleichen Pfanne zusammenfallen lassen (1–2 Min.).",
      "Couscous mit Spinat in eine Bowl geben, Lachs darauf anrichten und mit Zitronensaft beträufeln.",
    ],
  },
  {
    id: 53, name: "Gemüse-Eintopf mit Würstchen-Alternative (Speck)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Proteinreich"],
    healthScore: 3, budgetScore: 4, kcal: 470, time: 35,
    ingredients: [
      { productId: 13, amount: 300, unit: "g" },
      { productId: 23, amount: 100, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 34, amount: 80, unit: "g" },
      { productId: 24, amount: 200, unit: "g" },
    ],
    steps: [
      "Kartoffeln und Karotten schälen und in mundgerechte Stücke schneiden.",
      "Speck in einem Topf knusprig auslassen, Zwiebeln dazugeben und 3 Min. mitdünsten.",
      "Kartoffeln und Karotten dazugeben, mit Wasser auffüllen, bis alles knapp bedeckt ist.",
      "Zum Kochen bringen und 20 Min. köcheln, bis die Kartoffeln weich sind.",
      "Tomaten dazugeben, weitere 5 Min. köcheln lassen, mit Salz und Pfeffer abschmecken.",
    ],
  },
  {
    id: 54, name: "Linsensalat mit Zitronendressing", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Vegetarisch", "Proteinreich"],
    healthScore: 5, budgetScore: 5, kcal: 380, time: 30,
    ingredients: [
      { productId: 39, amount: 200, unit: "g" },
      { productId: 21, amount: 60, unit: "g" },
      { productId: 24, amount: 150, unit: "g" },
      { productId: 50, amount: 80, unit: "g" },
      { productId: 41, amount: 25, unit: "ml" },
    ],
    steps: [
      "Linsen in reichlich Wasser nach Packungsanweisung 20–25 Min. köcheln, bis sie weich, aber nicht matschig sind, dann abtropfen lassen.",
      "Zwiebeln fein würfeln, Tomaten in kleine Stücke schneiden.",
      "Zitrone auspressen und den Saft mit dem Öl verrühren, salzen und pfeffern.",
      "Linsen noch warm mit Zwiebeln und Tomaten vermischen.",
      "Mit dem Zitronendressing beträufeln, durchmischen und entweder warm oder als kalten Salat servieren.",
    ],
  },
  {
    id: 55, name: "Käsespätzli-Stil (Nudel-Käse-Pfanne)", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 2, budgetScore: 4, kcal: 600, time: 25,
    ingredients: [
      { productId: 12, amount: 250, unit: "g" },
      { productId: 6, amount: 150, unit: "g" },
      { productId: 21, amount: 100, unit: "g" },
      { productId: 3, amount: 30, unit: "g" },
    ],
    steps: [
      "Nudeln in Salzwasser nach Packungsanweisung kochen, abtropfen lassen.",
      "Zwiebeln in feine Ringe schneiden und in Butter bei mittlerer Hitze 8–10 Min. goldbraun und leicht karamellisiert braten (regelmässig wenden, nicht zu heiss, sonst verbrennen sie).",
      "Die heissen Nudeln zurück in den Topf geben, Käse darüberstreuen.",
      "Bei kleiner Hitze und Deckel 2–3 Min. ziehen lassen, bis der Käse geschmolzen ist, dabei einmal durchmischen.",
      "Mit den gerösteten Zwiebeln bestreut servieren.",
    ],
  },
  {
    id: 56, name: "Omelette mit Tomaten und Frühlingszwiebel-Stil", slot: ["Frühstück", "Mittag", "Abend"],
    portions: 1, style: ["Standard", "Vegetarisch", "Proteinreich"],
    healthScore: 4, budgetScore: 4, kcal: 330, time: 12,
    ingredients: [
      { productId: 1, amount: 3, unit: "Stk" },
      { productId: 24, amount: 100, unit: "g" },
      { productId: 21, amount: 30, unit: "g" },
    ],
    steps: [
      "Tomaten würfeln, Zwiebeln fein hacken.",
      "Beides in einer Pfanne mit etwas Öl 3 Min. andünsten, bis die Tomaten weich werden.",
      "Eier verquirlen, salzen und über das Gemüse in die Pfanne geben.",
      "Bei mittlerer Hitze stocken lassen, dabei die Pfanne leicht schwenken, bis die Oberseite fast fest ist.",
      "Zusammenklappen und auf einem Teller servieren.",
    ],
  },
  {
    id: 57, name: "Gebratener Reis mit Ei und Gemüse", slot: ["Mittag", "Abend"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 4, budgetScore: 5, kcal: 440, time: 20,
    ingredients: [
      { productId: 11, amount: 180, unit: "g" },
      { productId: 1, amount: 2, unit: "Stk" },
      { productId: 23, amount: 80, unit: "g" },
      { productId: 21, amount: 60, unit: "g" },
      { productId: 43, amount: 25, unit: "ml" },
    ],
    steps: [
      "Reis am Vortag kochen und über Nacht im Kühlschrank kalt stellen (kalter Reis brät krümeliger als frisch gekochter).",
      "Karotten fein würfeln, Zwiebeln klein hacken.",
      "Öl in einer grossen Pfanne stark erhitzen, Karotten und Zwiebeln 3 Min. anbraten.",
      "Eier dazugeben und unter Rühren stocken lassen, bis sie in kleine Stücke zerfallen.",
      "Kalten Reis dazugeben, gut durchmischen und 4–5 Min. braten, bis alles heiss ist. Mit Sojasauce abschmecken und servieren.",
    ],
  },
  {
    id: 58, name: "Vollkorn-Pancakes herzhaft mit Käse", slot: ["Frühstück"],
    portions: 2, style: ["Standard", "Vegetarisch"],
    healthScore: 3, budgetScore: 4, kcal: 400, time: 20,
    ingredients: [
      { productId: 7, amount: 120, unit: "g" },
      { productId: 1, amount: 2, unit: "Stk" },
      { productId: 2, amount: 200, unit: "ml" },
      { productId: 6, amount: 60, unit: "g" },
    ],
    steps: [
      "Mehl, Eier und Milch in einer Schüssel zu einem glatten, klümpchenfreien Teig verrühren (am besten mit einem Schwingbesen).",
      "Käse fein reiben und unter den Teig mischen.",
      "Eine Pfanne bei mittlerer Hitze mit wenig Öl erhitzen.",
      "Pro Pancake 2–3 Esslöffel Teig in die Pfanne geben und 2–3 Min. backen, bis die Unterseite goldbraun ist und sich Bläschen bilden.",
      "Wenden und weitere 1–2 Min. backen. Mit den restlichen Pancakes wiederholen und warm servieren.",
    ],
  },
];


const RECIPES = [...RECIPES_BASE, ...NEW_RECIPES];


const RECIPE_SLOTS = ["Frühstück", "Mittag", "Abend"];

const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

const FONT_LINK = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap";

function useFonts() {
  React.useEffect(() => {
    if (document.getElementById("np-fonts")) return;
    const link = document.createElement("link");
    link.id = "np-fonts";
    link.rel = "stylesheet";
    link.href = FONT_LINK;
    document.head.appendChild(link);
  }, []);
}

// --- Persistenz über localStorage ---
// Fehler (z. B. Privater Modus, deaktiviertes Storage) werden abgefangen, damit die
// App ohne Speichern weiterläuft statt abzustürzen.
const STORAGE_KEY = "menue-budget-app-v1";

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Speichern fehlgeschlagen (z. B. Privater Modus) - App funktioniert trotzdem weiter,
    // der Stand bleibt dann nur nicht über einen Neuladen hinaus erhalten.
  }
}

function clearSavedState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignorieren
  }
}

const COLORS = {
  ink: "#1C1B19",
  paper: "#FAF7F0",
  card: "#EFE9DA",
  accent: "#D4472E",
  good: "#3A5F4A",
  muted: "#8B8579",
  line: "#DAD3C2",
};

function calcCalories({ weight, height, age, sex, activity, goal }) {
  // Mifflin-St Jeor
  let bmr = sex === "m" ? 10 * weight + 6.25 * height - 5 * age + 5 : 10 * weight + 6.25 * height - 5 * age - 161;
  const activityFactors = { low: 1.2, medium: 1.45, high: 1.75 };
  let tdee = bmr * (activityFactors[activity] || 1.4);
  if (goal === "lose") tdee -= 400;
  if (goal === "gain") tdee += 350;
  return Math.round(tdee / 10) * 10;
}

function buildWeekPlan(style, seed) {
  const bySlot = { Frühstück: [], Mittag: [], Abend: [] };
  RECIPES.forEach((r) => {
    r.slot.forEach((s) => {
      if (r.style.includes(style)) bySlot[s].push(r);
    });
  });
  Object.keys(bySlot).forEach((s) => {
    if (bySlot[s].length === 0) bySlot[s] = RECIPES.filter((r) => r.slot.includes(s));
  });

  const plan = {};
  DAYS.forEach((day, di) => {
    plan[day] = {};
    RECIPE_SLOTS.forEach((slot, si) => {
      const list = bySlot[slot];
      const idx = (di * 3 + si + seed) % list.length;
      plan[day][slot] = list[idx];
    });
  });
  return plan;
}

function aggregateShoppingList(plan) {
  const map = {};
  Object.values(plan).forEach((dayMeals) => {
    Object.values(dayMeals).forEach((recipe) => {
      recipe.ingredients.forEach((ing) => {
        const key = ing.productId;
        if (!map[key]) map[key] = { productId: key, amount: 0, unit: ing.unit };
        map[key].amount += ing.amount;
      });
    });
  });
  return Object.values(map)
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      const rounded = roundToPacks(item.amount, item.unit, product);
      return { ...item, ...rounded, product };
    })
    .sort((a, b) => (a.product?.category || "").localeCompare(b.product?.category || ""));
}

function normalizedQty(amount, unit, productUnit) {
  if (productUnit === "1kg" && unit === "g") return amount / 1000;
  if (productUnit === "1L" && unit === "ml") return amount / 1000;
  if (productUnit === "100g" && unit === "g") return amount / 100;
  if (productUnit === "100ml" && unit === "ml") return amount / 100;
  if (productUnit === "1 Stk" && unit === "Stk") return amount;
  if (productUnit === "1kg" && unit === "kg") return amount;
  return amount / 100;
}

// Kosten einer Einkaufsliste-Position auf Basis der GERUNDETEN Packungsmenge
// (so wie tatsächlich an der Kasse bezahlt wird, nicht der theoretisch benötigten Menge)
function lineCost(item, store, deals) {
  const product = item.product || PRODUCTS.find((p) => p.id === item.productId);
  if (!product) return 0;
  const totalAmount = item.totalAmount ?? item.amount;
  const unit = item.packUnit || item.unit;
  const qty = normalizedQty(totalAmount, unit, product.unit);
  const unitPrice = deals ? effectivePriceFor(item.productId, store, deals) : product.prices[store];
  return qty * unitPrice;
}

function totalForStore(list, store, deals) {
  return list.reduce((sum, item) => sum + lineCost(item, store, deals), 0);
}

// --- Open Food Facts Anbindung ---
// Fragt öffentliche, kostenlose API ab: liefert Produktname + Makros pro 100g, falls bekannt.
async function lookupBarcode(code) {
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json`);
  if (!res.ok) throw new Error("Anfrage fehlgeschlagen");
  const data = await res.json();
  if (data.status !== 1 || !data.product) return null;
  const p = data.product;
  const n = p.nutriments || {};
  return {
    code,
    name: p.product_name || p.product_name_de || "Unbekanntes Produkt",
    brand: p.brands || "",
    kcal100: n["energy-kcal_100g"] ?? null,
    protein100: n.proteins_100g ?? null,
    carbs100: n.carbohydrates_100g ?? null,
    fat100: n.fat_100g ?? null,
  };
}

// Versucht den Scan einer Einkaufsliste-Position zuzuordnen (simpler Namensabgleich)
function matchScanToItem(scanResult, list) {
  if (!scanResult || !scanResult.name) return null;
  const scanLower = scanResult.name.toLowerCase();
  // Eigennamen sind oft kürzer als der OFF-Produktname ("Milch" vs. "Vollmilch UHT 3.5%") -
  // daher in beide Richtungen prüfen, welcher Listeneintrag am ehesten passt.
  let bestMatch = null;
  let bestScore = 0;
  list.forEach((item) => {
    const itemLower = item.product.name.toLowerCase();
    let score = 0;
    if (scanLower.includes(itemLower) || itemLower.includes(scanLower)) {
      score = itemLower.length;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  });
  return bestMatch;
}

function BarcodeScanner({ onResult, onClose }) {
  const videoRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const [supported, setSupported] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [status, setStatus] = useState("");

  React.useEffect(() => {
    if (!("BarcodeDetector" in window)) {
      setSupported(false);
      return;
    }
    let active = true;
    let detector;
    try {
      detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
    } catch {
      setSupported(false);
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((stream) => {
        if (!active) return;
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setScanning(true);
        }
      })
      .catch(() => setSupported(false));

    const interval = setInterval(async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) return;
      try {
        const codes = await detector.detect(videoRef.current);
        if (codes.length > 0 && active) {
          handleCode(codes[0].rawValue);
        }
      } catch {
        // Einzelne Frame-Fehler ignorieren
      }
    }, 400);

    return () => {
      active = false;
      clearInterval(interval);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleCode = async (code) => {
    setStatus("Suche Produkt …");
    try {
      const result = await lookupBarcode(code);
      if (result) {
        setStatus(`Gefunden: ${result.name}`);
        onResult(result);
      } else {
        setStatus("Kein Treffer in der Datenbank — bitte manuell abhaken.");
      }
    } catch {
      setStatus("Verbindung fehlgeschlagen — bitte manuell abhaken.");
    }
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(28,27,25,0.85)", display: "flex",
        alignItems: "center", justifyContent: "center", zIndex: 70, padding: 16,
      }}
    >
      <div style={{ background: COLORS.paper, borderRadius: 16, maxWidth: 420, width: "100%", padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontFamily: "Fraunces", fontSize: 18, fontWeight: 600, color: COLORS.ink, margin: 0 }}>
            Barcode scannen
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, color: COLORS.muted, cursor: "pointer", lineHeight: 1 }}>✕</button>
        </div>

        {supported ? (
          <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", background: "#000", aspectRatio: "4/3" }}>
            <video ref={videoRef} muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: "30% 12%", border: `2px solid ${COLORS.accent}`, borderRadius: 8 }} />
          </div>
        ) : (
          <div style={{ fontFamily: "Inter", fontSize: 13, color: COLORS.muted, padding: "10px 0" }}>
            Kamera-Scan wird auf diesem Gerät/Browser nicht unterstützt (z. B. iOS Safari). Bitte die Nummer unter dem Barcode manuell eingeben.
          </div>
        )}

        <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
          <input
            type="text" inputMode="numeric" placeholder="Barcode-Nummer (EAN)"
            value={manualCode} onChange={(e) => setManualCode(e.target.value)}
            style={{ ...inputStyle, flex: 1 }}
          />
          <PrimaryButton onClick={() => handleCode(manualCode)} disabled={!manualCode}>
            Suchen
          </PrimaryButton>
        </div>

        {status && (
          <div style={{ marginTop: 12, fontFamily: "Inter", fontSize: 12.5, color: COLORS.muted }}>{status}</div>
        )}
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
      <span style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: 22, color: COLORS.ink, letterSpacing: "-0.02em" }}>
        Menü&nbsp;<span style={{ color: COLORS.accent }}>&amp;</span>&nbsp;Budget
      </span>
    </div>
  );
}

function GearButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Einstellungen öffnen"
      style={{
        width: 36, height: 36, borderRadius: "50%", border: `1.5px solid ${COLORS.line}`,
        background: "#fff", color: COLORS.ink, cursor: "pointer", display: "flex",
        alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0,
      }}
    >
      ⚙
    </button>
  );
}

function Header({ onOpenSettings }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
      <Logo />
      <GearButton onClick={onOpenSettings} />
    </div>
  );
}

function StepDots({ step, total }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            width: i === step ? 18 : 6,
            height: 6,
            borderRadius: 3,
            background: i <= step ? COLORS.accent : COLORS.line,
            transition: "width 0.2s ease",
          }}
        />
      ))}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 18 }}>
      <div style={{ fontFamily: "Inter", fontSize: 12, fontWeight: 600, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
        {label}
      </div>
      {children}
    </label>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "11px 14px",
  fontFamily: "Inter",
  fontSize: 15,
  color: COLORS.ink,
  background: "#fff",
  border: `1.5px solid ${COLORS.line}`,
  borderRadius: 8,
  outline: "none",
};

function Pill({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "9px 16px",
        borderRadius: 100,
        border: `1.5px solid ${active ? COLORS.accent : COLORS.line}`,
        background: active ? COLORS.accent : "#fff",
        color: active ? "#fff" : COLORS.ink,
        fontFamily: "Inter",
        fontWeight: 600,
        fontSize: 13.5,
        cursor: "pointer",
        transition: "all 0.15s ease",
      }}
    >
      {children}
    </button>
  );
}

function PrimaryButton({ onClick, children, disabled, style }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "13px 24px",
        borderRadius: 8,
        border: "none",
        background: disabled ? COLORS.line : COLORS.ink,
        color: disabled ? COLORS.muted : COLORS.paper,
        fontFamily: "Inter",
        fontWeight: 600,
        fontSize: 14.5,
        cursor: disabled ? "not-allowed" : "pointer",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    weight: 75, height: 178, age: 27, sex: "m", activity: "medium", goal: "maintain",
    persons: 2, budget: 120, style: "Standard", stores: ["Migros", "Coop"],
  });

  const steps = ["Körperdaten", "Ziel & Aktivität", "Haushalt & Budget", "Läden"];

  const update = (k, v) => setData((d) => ({ ...d, [k]: v }));

  return (
    <div style={{ maxWidth: 460, margin: "0 auto", padding: "40px 20px" }}>
      <div style={{ marginBottom: 28 }}>
        <Logo />
      </div>
      <div style={{ marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: "Inter", fontSize: 12, fontWeight: 600, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Schritt {step + 1} / {steps.length} — {steps[step]}
        </span>
      </div>
      <div style={{ marginBottom: 28 }}>
        <StepDots step={step} total={steps.length} />
      </div>

      <div style={{ background: "#fff", border: `1.5px solid ${COLORS.line}`, borderRadius: 14, padding: 26 }}>
        {step === 0 && (
          <>
            <Field label="Gewicht (kg)">
              <input type="number" style={inputStyle} value={data.weight} onChange={(e) => update("weight", +e.target.value)} />
            </Field>
            <Field label="Grösse (cm)">
              <input type="number" style={inputStyle} value={data.height} onChange={(e) => update("height", +e.target.value)} />
            </Field>
            <Field label="Alter">
              <input type="number" style={inputStyle} value={data.age} onChange={(e) => update("age", +e.target.value)} />
            </Field>
            <Field label="Geschlecht">
              <div style={{ display: "flex", gap: 8 }}>
                <Pill active={data.sex === "m"} onClick={() => update("sex", "m")}>Männlich</Pill>
                <Pill active={data.sex === "f"} onClick={() => update("sex", "f")}>Weiblich</Pill>
              </div>
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field label="Ziel">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Pill active={data.goal === "lose"} onClick={() => update("goal", "lose")}>Abnehmen</Pill>
                <Pill active={data.goal === "maintain"} onClick={() => update("goal", "maintain")}>Halten</Pill>
                <Pill active={data.goal === "gain"} onClick={() => update("goal", "gain")}>Aufbau</Pill>
              </div>
            </Field>
            <Field label="Aktivitätslevel">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Pill active={data.activity === "low"} onClick={() => update("activity", "low")}>Wenig Bewegung</Pill>
                <Pill active={data.activity === "medium"} onClick={() => update("activity", "medium")}>Moderat</Pill>
                <Pill active={data.activity === "high"} onClick={() => update("activity", "high")}>Sehr aktiv</Pill>
              </div>
            </Field>
            <Field label="Ernährungsstil">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Pill active={data.style === "Standard"} onClick={() => update("style", "Standard")}>Standard</Pill>
                <Pill active={data.style === "Vegetarisch"} onClick={() => update("style", "Vegetarisch")}>Vegetarisch</Pill>
                <Pill active={data.style === "Proteinreich"} onClick={() => update("style", "Proteinreich")}>Proteinreich</Pill>
              </div>
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <Field label="Anzahl Personen im Haushalt">
              <input type="number" min={1} style={inputStyle} value={data.persons} onChange={(e) => update("persons", +e.target.value)} />
            </Field>
            <Field label="Budget pro Woche (CHF)">
              <input type="number" min={1} style={inputStyle} value={data.budget} onChange={(e) => update("budget", +e.target.value)} />
            </Field>
          </>
        )}

        {step === 3 && (
          <>
            <Field label="Welche Läden sollen verglichen werden?">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {STORES.map((s) => (
                  <Pill
                    key={s}
                    active={data.stores.includes(s)}
                    onClick={() =>
                      update("stores", data.stores.includes(s) ? data.stores.filter((x) => x !== s) : [...data.stores, s])
                    }
                  >
                    {s}
                  </Pill>
                ))}
              </div>
            </Field>
          </>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22 }}>
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          style={{
            visibility: step === 0 ? "hidden" : "visible",
            background: "none", border: "none", color: COLORS.muted, fontFamily: "Inter", fontWeight: 600, fontSize: 14, cursor: "pointer",
          }}
        >
          Zurück
        </button>
        {step < steps.length - 1 ? (
          <PrimaryButton onClick={() => setStep((s) => s + 1)}>Weiter</PrimaryButton>
        ) : (
          <PrimaryButton disabled={data.stores.length === 0} onClick={() => onDone(data)}>
            Wochenplan erstellen
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}

function ScoreDots({ value, color }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: i < value ? color : COLORS.line }} />
      ))}
    </div>
  );
}

function RecipeCard({ recipe, onOpen, onSwap }) {
  return (
    <div
      style={{
        position: "relative",
        background: "#fff",
        border: `1px solid ${COLORS.line}`,
        borderRadius: 10,
        padding: "12px 14px",
      }}
    >
      <button
        onClick={onOpen}
        style={{
          textAlign: "left",
          width: "100%",
          background: "none",
          border: "none",
          padding: 0,
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 13.5, color: COLORS.ink, lineHeight: 1.3, paddingRight: 22 }}>
          {recipe.name}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, color: COLORS.muted }}>{recipe.kcal} kcal · {recipe.time} min</span>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 9, color: COLORS.muted, fontFamily: "Inter" }}>Gesund</span>
            <ScoreDots value={recipe.healthScore} color={COLORS.good} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 9, color: COLORS.muted, fontFamily: "Inter" }}>Günstig</span>
            <ScoreDots value={recipe.budgetScore} color={COLORS.accent} />
          </div>
        </div>
      </button>
      {onSwap && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSwap();
          }}
          aria-label="Mahlzeit tauschen"
          title="Mahlzeit tauschen"
          style={{
            position: "absolute", top: 10, right: 10, width: 20, height: 20, borderRadius: "50%",
            border: `1px solid ${COLORS.line}`, background: "#fff", color: COLORS.muted,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, cursor: "pointer", padding: 0,
          }}
        >
          ⇄
        </button>
      )}
    </div>
  );
}

function RecipeModal({ recipe, onClose }) {
  if (!recipe) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(28,27,25,0.55)", display: "flex",
        alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: COLORS.paper, borderRadius: 16, maxWidth: 480, width: "100%", maxHeight: "85vh", overflowY: "auto", padding: 26 }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
          <h2 style={{ fontFamily: "Fraunces", fontSize: 22, fontWeight: 600, color: COLORS.ink, margin: 0, paddingRight: 12 }}>
            {recipe.name}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, color: COLORS.muted, cursor: "pointer", lineHeight: 1 }}>✕</button>
        </div>
        <div style={{ display: "flex", gap: 14, marginBottom: 16, fontFamily: "JetBrains Mono", fontSize: 12, color: COLORS.muted }}>
          <span>{recipe.kcal} kcal</span>
          <span>·</span>
          <span>{recipe.time} Min.</span>
          <span>·</span>
          <span>{recipe.portions} Portion{recipe.portions > 1 ? "en" : ""}</span>
        </div>
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontFamily: "Inter", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
            Zutaten
          </div>
          {recipe.ingredients.map((ing, i) => {
            const p = PRODUCTS.find((x) => x.id === ing.productId);
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${COLORS.line}`, fontFamily: "Inter", fontSize: 13.5 }}>
                <span>{p?.name}</span>
                <span style={{ color: COLORS.muted, fontFamily: "JetBrains Mono", fontSize: 12.5 }}>{ing.amount} {ing.unit}</span>
              </div>
            );
          })}
        </div>
        <div>
          <div style={{ fontFamily: "Inter", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
            Zubereitung
          </div>
          {recipe.steps.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
              <div style={{ fontFamily: "Fraunces", fontWeight: 600, color: COLORS.accent, fontSize: 14, minWidth: 18 }}>{i + 1}</div>
              <div style={{ fontFamily: "Inter", fontSize: 13.5, color: COLORS.ink, lineHeight: 1.5 }}>{s}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Findet alle Rezepte, die für genau diesen Slot + Stil passen würden (für den Tausch),
// ohne das aktuell eingeplante Rezept selbst.
function alternativesFor(slot, style, currentRecipeId) {
  let candidates = RECIPES.filter((r) => r.slot.includes(slot) && r.style.includes(style) && r.id !== currentRecipeId);
  if (candidates.length === 0) {
    // Fallback: falls der Stil im Slot zu wenige Treffer hat, alle Rezepte des Slots zulassen
    candidates = RECIPES.filter((r) => r.slot.includes(slot) && r.id !== currentRecipeId);
  }
  return candidates;
}

function SwapModal({ day, slot, currentRecipe, style, onPick, onClose }) {
  const alternatives = useMemo(() => alternativesFor(slot, style, currentRecipe.id), [slot, style, currentRecipe.id]);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(28,27,25,0.55)", display: "flex",
        alignItems: "center", justifyContent: "center", zIndex: 55, padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: COLORS.paper, borderRadius: 16, maxWidth: 480, width: "100%", maxHeight: "85vh", overflowY: "auto", padding: 26 }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
          <h2 style={{ fontFamily: "Fraunces", fontSize: 20, fontWeight: 600, color: COLORS.ink, margin: 0, paddingRight: 12 }}>
            {slot} tauschen — {day}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, color: COLORS.muted, cursor: "pointer", lineHeight: 1 }}>✕</button>
        </div>
        <div style={{ fontFamily: "Inter", fontSize: 12.5, color: COLORS.muted, marginBottom: 16 }}>
          Aktuell: {currentRecipe.name}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {alternatives.map((r) => (
            <button
              key={r.id}
              onClick={() => onPick(r)}
              style={{
                textAlign: "left", background: "#fff", border: `1px solid ${COLORS.line}`, borderRadius: 10,
                padding: "12px 14px", cursor: "pointer", display: "flex", flexDirection: "column", gap: 6,
              }}
            >
              <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 13.5, color: COLORS.ink }}>{r.name}</div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontFamily: "JetBrains Mono", fontSize: 11, color: COLORS.muted }}>{r.kcal} kcal · {r.time} min</span>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 9, color: COLORS.muted, fontFamily: "Inter" }}>Gesund</span>
                  <ScoreDots value={r.healthScore} color={COLORS.good} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 9, color: COLORS.muted, fontFamily: "Inter" }}>Günstig</span>
                  <ScoreDots value={r.budgetScore} color={COLORS.accent} />
                </div>
              </div>
            </button>
          ))}
        </div>

        {alternatives.length === 0 && (
          <div style={{ fontFamily: "Inter", fontSize: 13, color: COLORS.muted, padding: "10px 0" }}>
            Keine passende Alternative für diesen Slot gefunden.
          </div>
        )}
      </div>
    </div>
  );
}

function SettingsModal({ profile, onSave, onClose, onResetAll }) {
  const [data, setData] = useState({ ...profile });
  const [confirmReset, setConfirmReset] = useState(false);
  const update = (k, v) => setData((d) => ({ ...d, [k]: v }));

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(28,27,25,0.55)", display: "flex",
        alignItems: "center", justifyContent: "center", zIndex: 60, padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: COLORS.paper, borderRadius: 16, maxWidth: 460, width: "100%", maxHeight: "85vh", overflowY: "auto", padding: 26 }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h2 style={{ fontFamily: "Fraunces", fontSize: 20, fontWeight: 600, color: COLORS.ink, margin: 0 }}>
            Einstellungen
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, color: COLORS.muted, cursor: "pointer", lineHeight: 1 }}>✕</button>
        </div>

        <div style={{ fontFamily: "Inter", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
          Körperdaten &amp; Ziel
        </div>
        <Field label="Gewicht (kg)">
          <input type="number" style={inputStyle} value={data.weight} onChange={(e) => update("weight", +e.target.value)} />
        </Field>
        <Field label="Grösse (cm)">
          <input type="number" style={inputStyle} value={data.height} onChange={(e) => update("height", +e.target.value)} />
        </Field>
        <Field label="Alter">
          <input type="number" style={inputStyle} value={data.age} onChange={(e) => update("age", +e.target.value)} />
        </Field>
        <Field label="Geschlecht">
          <div style={{ display: "flex", gap: 8 }}>
            <Pill active={data.sex === "m"} onClick={() => update("sex", "m")}>Männlich</Pill>
            <Pill active={data.sex === "f"} onClick={() => update("sex", "f")}>Weiblich</Pill>
          </div>
        </Field>
        <Field label="Aktivitätslevel">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Pill active={data.activity === "low"} onClick={() => update("activity", "low")}>Wenig Bewegung</Pill>
            <Pill active={data.activity === "medium"} onClick={() => update("activity", "medium")}>Moderat</Pill>
            <Pill active={data.activity === "high"} onClick={() => update("activity", "high")}>Sehr aktiv</Pill>
          </div>
        </Field>
        <Field label="Ziel">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Pill active={data.goal === "lose"} onClick={() => update("goal", "lose")}>Abnehmen</Pill>
            <Pill active={data.goal === "maintain"} onClick={() => update("goal", "maintain")}>Halten</Pill>
            <Pill active={data.goal === "gain"} onClick={() => update("goal", "gain")}>Aufbau</Pill>
          </div>
        </Field>
        <Field label="Ernährungsstil">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Pill active={data.style === "Standard"} onClick={() => update("style", "Standard")}>Standard</Pill>
            <Pill active={data.style === "Vegetarisch"} onClick={() => update("style", "Vegetarisch")}>Vegetarisch</Pill>
            <Pill active={data.style === "Proteinreich"} onClick={() => update("style", "Proteinreich")}>Proteinreich</Pill>
          </div>
        </Field>

        <div style={{ fontFamily: "Inter", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em", margin: "20px 0 10px" }}>
          Haushalt &amp; Budget
        </div>
        <Field label="Anzahl Personen im Haushalt">
          <input type="number" min={1} style={inputStyle} value={data.persons} onChange={(e) => update("persons", +e.target.value)} />
        </Field>
        <Field label="Budget pro Woche (CHF)">
          <input type="number" min={1} style={inputStyle} value={data.budget} onChange={(e) => update("budget", +e.target.value)} />
        </Field>

        <div style={{ fontFamily: "Inter", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em", margin: "20px 0 10px" }}>
          Läden für den Preisvergleich
        </div>
        <Field label="Welche Läden sollen verglichen werden?">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {STORES.map((s) => (
              <Pill
                key={s}
                active={data.stores.includes(s)}
                onClick={() =>
                  update("stores", data.stores.includes(s) ? data.stores.filter((x) => x !== s) : [...data.stores, s])
                }
              >
                {s}
              </Pill>
            ))}
          </div>
        </Field>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22 }}>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: COLORS.muted, fontFamily: "Inter", fontWeight: 600, fontSize: 14, cursor: "pointer" }}
          >
            Abbrechen
          </button>
          <PrimaryButton disabled={data.stores.length === 0} onClick={() => onSave(data)}>
            Speichern
          </PrimaryButton>
        </div>

        <div style={{ borderTop: `1px solid ${COLORS.line}`, marginTop: 24, paddingTop: 16 }}>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              style={{ background: "none", border: "none", color: COLORS.accent, fontFamily: "Inter", fontWeight: 600, fontSize: 13, cursor: "pointer", padding: 0 }}
            >
              Alle Daten löschen &amp; neu starten
            </button>
          ) : (
            <div>
              <div style={{ fontFamily: "Inter", fontSize: 12.5, color: COLORS.ink, marginBottom: 10 }}>
                Das löscht Profil, Wochenplan und alle gespeicherten Aktionspreise unwiderruflich. Sicher?
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => setConfirmReset(false)}
                  style={{ background: "none", border: "none", color: COLORS.muted, fontFamily: "Inter", fontWeight: 600, fontSize: 13, cursor: "pointer", padding: 0 }}
                >
                  Abbrechen
                </button>
                <button
                  onClick={onResetAll}
                  style={{ background: COLORS.accent, border: "none", color: "#fff", fontFamily: "Inter", fontWeight: 600, fontSize: 13, cursor: "pointer", padding: "8px 14px", borderRadius: 8 }}
                >
                  Ja, alles löschen
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function WeekPlanView({ profile, plan, onRegenerate, onOpenRecipe, onGoToList, onSwapRequest }) {
  const kcalTarget = calcCalories(profile);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div>
          <div style={{ fontFamily: "Inter", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Dein Tagesziel
          </div>
          <div style={{ fontFamily: "Fraunces", fontSize: 28, fontWeight: 700, color: COLORS.ink }}>
            {kcalTarget.toLocaleString("de-CH")} <span style={{ fontSize: 15, fontWeight: 400, color: COLORS.muted }}>kcal / Tag</span>
          </div>
        </div>
        <button
          onClick={onRegenerate}
          style={{ background: "none", border: `1.5px solid ${COLORS.line}`, borderRadius: 8, padding: "9px 14px", fontFamily: "Inter", fontWeight: 600, fontSize: 13, color: COLORS.ink, cursor: "pointer" }}
        >
          ↻ Plan neu mischen
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {DAYS.map((day) => {
          const dayKcal = RECIPE_SLOTS.reduce((sum, slot) => sum + plan[day][slot].kcal, 0);
          return (
            <div key={day} style={{ background: "#fff", border: `1px solid ${COLORS.line}`, borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                <span style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 16, color: COLORS.ink }}>{day}</span>
                <span style={{ fontFamily: "JetBrains Mono", fontSize: 11.5, color: COLORS.muted }}>{dayKcal} kcal</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
                {RECIPE_SLOTS.map((slot) => (
                  <div key={slot}>
                    <div style={{ fontSize: 10, fontFamily: "Inter", fontWeight: 700, color: COLORS.accent, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                      {slot}
                    </div>
                    <RecipeCard
                      recipe={plan[day][slot]}
                      onOpen={() => onOpenRecipe(plan[day][slot])}
                      onSwap={() => onSwapRequest(day, slot)}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>


      <div style={{ marginTop: 24, display: "flex", justifyContent: "center" }}>
        <PrimaryButton onClick={onGoToList} style={{ padding: "14px 32px" }}>
          Einkaufsliste &amp; Budget ansehen →
        </PrimaryButton>
      </div>
    </div>
  );
}

function DealEditor({ list, stores, deals, onSaveDeal, onRemoveDeal }) {
  const [open, setOpen] = useState(false);
  const [productId, setProductId] = useState(list[0]?.productId || null);
  const [store, setStore] = useState(stores[0]);
  const [price, setPrice] = useState("");
  const [until, setUntil] = useState("");

  const activeDeals = Object.entries(deals)
    .map(([key, d]) => ({ key, ...d }))
    .filter((d) => !d.until || d.until >= todayISO());

  const submit = () => {
    if (!productId || !store || !price) return;
    onSaveDeal(productId, store, parseFloat(price), until || null);
    setPrice("");
    setUntil("");
  };

  return (
    <div style={{ maxWidth: 420, margin: "16px auto 0", padding: "14px 16px", background: "#fff", border: `1px solid ${COLORS.line}`, borderRadius: 10 }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}
      >
        <span style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 13, color: COLORS.ink }}>
          🏷 Aktionspreise ({activeDeals.length} aktiv)
        </span>
        <span style={{ color: COLORS.muted, fontSize: 13 }}>{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div style={{ marginTop: 14 }}>
          {activeDeals.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              {activeDeals.map((d) => {
                const p = PRODUCTS.find((x) => x.id === d.productId);
                return (
                  <div key={d.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, padding: "5px 0", borderBottom: `1px solid ${COLORS.line}` }}>
                    <span style={{ fontFamily: "Inter", color: COLORS.ink }}>{p?.name} · {d.store}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontFamily: "JetBrains Mono", color: COLORS.accent }}>CHF {d.price.toFixed(2)}</span>
                      <span style={{ fontFamily: "Inter", color: COLORS.muted, fontSize: 11 }}>{d.until ? `bis ${d.until}` : "ohne Enddatum"}</span>
                      <button onClick={() => onRemoveDeal(d.key)} aria-label="Aktion entfernen" style={{ background: "none", border: "none", color: COLORS.muted, cursor: "pointer", fontSize: 13 }}>✕</button>
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
            <select value={productId ?? ""} onChange={(e) => setProductId(+e.target.value)} style={{ ...inputStyle, padding: "8px 10px", fontSize: 13 }}>
              {list.map((item) => {
                const p = PRODUCTS.find((x) => x.id === item.productId);
                return <option key={item.productId} value={item.productId}>{p?.name}</option>;
              })}
            </select>
            <select value={store} onChange={(e) => setStore(e.target.value)} style={{ ...inputStyle, padding: "8px 10px", fontSize: 13 }}>
              {stores.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
            <input
              type="number" step="0.05" placeholder="Aktionspreis CHF"
              value={price} onChange={(e) => setPrice(e.target.value)}
              style={{ ...inputStyle, padding: "8px 10px", fontSize: 13 }}
            />
            <input
              type="date" value={until} onChange={(e) => setUntil(e.target.value)}
              style={{ ...inputStyle, padding: "8px 10px", fontSize: 13 }}
            />
          </div>
          <PrimaryButton onClick={submit} style={{ width: "100%", padding: "9px 0", fontSize: 13 }}>
            Aktion speichern
          </PrimaryButton>
          <div style={{ fontFamily: "Inter", fontSize: 11, color: COLORS.muted, marginTop: 8 }}>
            Preis gilt je Packungseinheit ({PRODUCTS.find((p) => p.id === productId)?.unit}). Enddatum optional — ohne Datum bleibt die Aktion dauerhaft aktiv.
          </div>
        </div>
      )}
    </div>
  );
}

function ReceiptView({ profile, plan, onBack, deals, onSaveDeal, onRemoveDeal }) {
  const list = useMemo(() => aggregateShoppingList(plan), [plan]);
  const storeTotals = useMemo(() => {
    const t = {};
    profile.stores.forEach((s) => (t[s] = totalForStore(list, s, deals)));
    return t;
  }, [list, profile.stores, deals]);

  const cheapest = Object.entries(storeTotals).sort((a, b) => a[1] - b[1])[0];
  const [selectedStore, setSelectedStore] = useState(cheapest?.[0] || profile.stores[0]);
  const [checked, setChecked] = useState({});
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanMatches, setScanMatches] = useState({}); // productId -> { name, kcal100, protein100, ... }

  const mixedTotal = useMemo(() => {
    return list.reduce((sum, item) => {
      const best = profile.stores.reduce((b, s) => {
        const priceB = effectivePriceFor(item.productId, b, deals);
        const priceS = effectivePriceFor(item.productId, s, deals);
        return priceS < priceB ? s : b;
      }, profile.stores[0]);
      return sum + lineCost(item, best, deals);
    }, 0);
  }, [list, profile.stores, deals]);

  const budgetDelta = profile.budget - storeTotals[selectedStore];
  const checkedCount = Object.values(checked).filter(Boolean).length;

  const toggleChecked = (productId) => {
    setChecked((c) => ({ ...c, [productId]: !c[productId] }));
  };

  const handleScanResult = (result) => {
    const matched = matchScanToItem(result, list);
    if (matched) {
      setScanMatches((m) => ({ ...m, [matched.productId]: result }));
      setChecked((c) => ({ ...c, [matched.productId]: true }));
    }
  };

  return (
    <div>
      <button onClick={onBack} style={{ background: "none", border: "none", color: COLORS.muted, fontFamily: "Inter", fontWeight: 600, fontSize: 13, cursor: "pointer", marginBottom: 16, padding: 0 }}>
        ← Zurück zum Wochenplan
      </button>

      <div style={{ fontFamily: "Inter", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
        Laden wählen
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        {profile.stores.map((s) => (
          <Pill key={s} active={selectedStore === s} onClick={() => setSelectedStore(s)}>
            {s} {s === cheapest?.[0] && <span style={{ opacity: 0.8 }}>· günstigster</span>}
          </Pill>
        ))}
      </div>

      <div style={{ maxWidth: 420, margin: "0 auto 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: "Inter", fontSize: 12.5, color: COLORS.muted }}>
          {checkedCount} / {list.length} im Wagen
        </span>
        <button
          onClick={() => setScannerOpen(true)}
          style={{
            display: "flex", alignItems: "center", gap: 6, background: COLORS.ink, color: COLORS.paper,
            border: "none", borderRadius: 8, padding: "9px 14px", fontFamily: "Inter", fontWeight: 600, fontSize: 13, cursor: "pointer",
          }}
        >
          📷 Scannen
        </button>
      </div>

      {/* Kassenzettel */}
      <div
        style={{
          background: "#fff",
          maxWidth: 420,
          margin: "0 auto",
          padding: "28px 24px 36px",
          boxShadow: "0 2px 18px rgba(28,27,25,0.10)",
          fontFamily: "JetBrains Mono",
          position: "relative",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <div style={{ fontFamily: "Fraunces", fontWeight: 700, fontSize: 18, color: COLORS.ink }}>{selectedStore}</div>
          <div style={{ fontSize: 10.5, color: COLORS.muted, marginTop: 2 }}>WOCHEN-EINKAUF · {profile.persons} PERSON{profile.persons > 1 ? "EN" : ""}</div>
        </div>
        <div style={{ borderTop: `1.5px dashed ${COLORS.line}`, borderBottom: `1.5px dashed ${COLORS.line}`, padding: "12px 0", marginBottom: 14 }}>
          {list.map((item) => {
            const cost = lineCost(item, selectedStore, deals);
            const isCheap = cheapestStoreFor(item.productId, deals) === selectedStore;
            const isDeal = !!activeDeal(deals, item.productId, selectedStore);
            const isChecked = !!checked[item.productId];
            const scanMatch = scanMatches[item.productId];
            return (
              <div key={item.productId} style={{ padding: "5px 0", opacity: isChecked ? 0.5 : 1 }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <button
                    onClick={() => toggleChecked(item.productId)}
                    aria-label={isChecked ? "Als nicht erledigt markieren" : "Als erledigt markieren"}
                    style={{
                      width: 16, height: 16, marginTop: 2, borderRadius: 4, flexShrink: 0,
                      border: `1.5px solid ${isChecked ? COLORS.good : COLORS.line}`,
                      background: isChecked ? COLORS.good : "#fff", color: "#fff", fontSize: 10,
                      display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0,
                    }}
                  >
                    {isChecked ? "✓" : ""}
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: COLORS.ink, textDecoration: isChecked ? "line-through" : "none" }}>
                      <span style={{ flex: 1 }}>
                        {item.product?.name}
                        {isDeal && <span style={{ color: COLORS.accent, marginLeft: 6, fontSize: 10 }}>AKTION</span>}
                        {scanMatch && <span style={{ color: COLORS.good, marginLeft: 6, fontSize: 10 }}>GESCANNT</span>}
                      </span>
                      <span style={{ width: 70, textAlign: "right", color: isCheap ? COLORS.good : COLORS.ink }}>
                        {cost.toFixed(2)}
                      </span>
                    </div>
                    <div style={{ fontSize: 10.5, color: COLORS.muted, fontFamily: "Inter" }}>
                      {item.packs}× {item.label}
                      {scanMatch?.kcal100 != null && ` · laut Scan ${scanMatch.kcal100} kcal/100g`}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700, color: COLORS.ink, marginBottom: 4 }}>
          <span>TOTAL</span>
          <span>CHF {storeTotals[selectedStore].toFixed(2)}</span>
        </div>
        <div
          style={{
            display: "flex", justifyContent: "space-between", fontSize: 12, marginTop: 10, padding: "8px 10px",
            background: budgetDelta >= 0 ? "rgba(58,95,74,0.10)" : "rgba(212,71,46,0.10)",
            color: budgetDelta >= 0 ? COLORS.good : COLORS.accent, borderRadius: 6,
          }}
        >
          <span>Budget {profile.budget.toFixed(2)} CHF</span>
          <span>{budgetDelta >= 0 ? `+${budgetDelta.toFixed(2)} übrig` : `${budgetDelta.toFixed(2)} über Budget`}</span>
        </div>
        <svg viewBox="0 0 420 14" style={{ position: "absolute", bottom: -1, left: 0, width: "100%", height: 14 }}>
          <polyline points={Array.from({ length: 22 }, (_, i) => `${i * 20},${i % 2 === 0 ? 0 : 14}`).join(" ")} fill="#fff" />
        </svg>
      </div>

      {Object.keys(scanMatches).length > 0 && (
        <MacroComparisonPanel scanMatches={scanMatches} list={list} />
      )}

      <div style={{ maxWidth: 420, margin: "30px auto 0", padding: "16px 18px", background: COLORS.card, borderRadius: 10 }}>
        <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 13, color: COLORS.ink, marginBottom: 4 }}>
          💡 Mit smarter Verteilung über alle gewählten Läden
        </div>
        <div style={{ fontFamily: "JetBrains Mono", fontSize: 13, color: COLORS.good }}>
          CHF {mixedTotal.toFixed(2)} <span style={{ fontFamily: "Inter", color: COLORS.muted, fontSize: 12 }}>
            ({(storeTotals[selectedStore] - mixedTotal >= 0 ? "−" : "+")}{Math.abs(storeTotals[selectedStore] - mixedTotal).toFixed(2)} ggü. {selectedStore})
          </span>
        </div>
      </div>

      <DealEditor list={list} stores={profile.stores} deals={deals} onSaveDeal={onSaveDeal} onRemoveDeal={onRemoveDeal} />

      <div style={{ marginTop: 16, maxWidth: 420, margin: "16px auto 0" }}>
        <div style={{ fontFamily: "Inter", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
          Preisvergleich aller Läden
        </div>
        {Object.entries(storeTotals).sort((a, b) => a[1] - b[1]).map(([s, total]) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span style={{ width: 70, fontFamily: "Inter", fontSize: 12.5, color: COLORS.ink }}>{s}</span>
            <div style={{ flex: 1, height: 8, background: COLORS.line, borderRadius: 4, overflow: "hidden" }}>
              <div style={{ width: `${(total / Math.max(...Object.values(storeTotals))) * 100}%`, height: "100%", background: s === cheapest[0] ? COLORS.good : COLORS.accent }} />
            </div>
            <span style={{ width: 60, textAlign: "right", fontFamily: "JetBrains Mono", fontSize: 12 }}>{total.toFixed(2)}</span>
          </div>
        ))}
      </div>

      {scannerOpen && (
        <BarcodeScanner onResult={handleScanResult} onClose={() => setScannerOpen(false)} />
      )}
    </div>
  );
}

function MacroComparisonPanel({ scanMatches, list }) {
  const rows = Object.entries(scanMatches).map(([productId, scan]) => {
    const item = list.find((i) => i.productId === +productId);
    return { item, scan };
  });

  return (
    <div style={{ maxWidth: 420, margin: "16px auto 0", padding: "14px 16px", background: "#fff", border: `1px solid ${COLORS.line}`, borderRadius: 10 }}>
      <div style={{ fontFamily: "Inter", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
        Makros aus gescannten Produkten (pro 100g)
      </div>
      {rows.map(({ item, scan }) => (
        <div key={scan.code} style={{ padding: "6px 0", borderBottom: `1px solid ${COLORS.line}` }}>
          <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 12.5, color: COLORS.ink }}>{scan.name}</div>
          <div style={{ display: "flex", gap: 12, fontFamily: "JetBrains Mono", fontSize: 11, color: COLORS.muted, marginTop: 2 }}>
            <span>{scan.kcal100 != null ? `${scan.kcal100} kcal` : "kcal —"}</span>
            <span>{scan.protein100 != null ? `${scan.protein100}g Eiw.` : "Eiw. —"}</span>
            <span>{scan.carbs100 != null ? `${scan.carbs100}g KH` : "KH —"}</span>
            <span>{scan.fat100 != null ? `${scan.fat100}g Fett` : "Fett —"}</span>
          </div>
        </div>
      ))}
      <div style={{ fontFamily: "Inter", fontSize: 10.5, color: COLORS.muted, marginTop: 10 }}>
        Quelle: Open Food Facts. Werte ersetzen die geschätzten Rezept-Makros für dieses Produkt.
      </div>
    </div>
  );
}

export default function App() {
  useFonts();
  const saved = useMemo(() => loadSavedState(), []);
  const [screen, setScreen] = useState(saved?.profile && saved?.plan ? "plan" : "onboarding");
  const [profile, setProfile] = useState(saved?.profile || null);
  const [plan, setPlan] = useState(saved?.plan || null);
  const [seed, setSeed] = useState(saved?.seed || 0);
  const [openRecipe, setOpenRecipe] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [deals, setDeals] = useState(saved?.deals || {});
  const [swapRequest, setSwapRequest] = useState(null); // { day, slot } | null

  // Jede relevante Änderung wird automatisch lokal gespeichert.
  React.useEffect(() => {
    if (!profile || !plan) return;
    saveState({ profile, plan, seed, deals });
  }, [profile, plan, seed, deals]);

  const handleOnboardingDone = (data) => {
    setProfile(data);
    setPlan(buildWeekPlan(data.style, 0));
    setScreen("plan");
  };

  const regenerate = () => {
    const next = seed + 1;
    setSeed(next);
    setPlan(buildWeekPlan(profile.style, next));
  };

  const handleSaveSettings = (data) => {
    const styleChanged = data.style !== profile.style;
    setProfile(data);
    if (styleChanged) setPlan(buildWeekPlan(data.style, seed));
    setShowSettings(false);
  };

  const handleSaveDeal = (productId, store, price, until) => {
    const key = `${productId}_${store}`;
    setDeals((d) => ({ ...d, [key]: { productId, store, price, until } }));
  };

  const handleRemoveDeal = (key) => {
    setDeals((d) => {
      const next = { ...d };
      delete next[key];
      return next;
    });
  };

  const handleResetAll = () => {
    clearSavedState();
    setProfile(null);
    setPlan(null);
    setSeed(0);
    setDeals({});
    setShowSettings(false);
    setScreen("onboarding");
  };

  const handlePickSwap = (newRecipe) => {
    if (!swapRequest) return;
    const { day, slot } = swapRequest;
    setPlan((prev) => ({
      ...prev,
      [day]: { ...prev[day], [slot]: newRecipe },
    }));
    setSwapRequest(null);
  };

  return (
    <div style={{ background: COLORS.paper, minHeight: "100%", color: COLORS.ink }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        button:focus-visible, input:focus-visible { outline: 2px solid ${COLORS.accent}; outline-offset: 2px; }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
      `}</style>

      {screen === "onboarding" && <Onboarding onDone={handleOnboardingDone} />}

      {screen === "plan" && profile && plan && (
        <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 18px 60px" }}>
          <Header onOpenSettings={() => setShowSettings(true)} />
          <WeekPlanView
            profile={profile}
            plan={plan}
            onRegenerate={regenerate}
            onOpenRecipe={setOpenRecipe}
            onGoToList={() => setScreen("list")}
            onSwapRequest={(day, slot) => setSwapRequest({ day, slot })}
          />
        </div>
      )}

      {screen === "list" && profile && plan && (
        <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 18px 60px" }}>
          <Header onOpenSettings={() => setShowSettings(true)} />
          <ReceiptView
            profile={profile}
            plan={plan}
            onBack={() => setScreen("plan")}
            deals={deals}
            onSaveDeal={handleSaveDeal}
            onRemoveDeal={handleRemoveDeal}
          />
        </div>
      )}

      <RecipeModal recipe={openRecipe} onClose={() => setOpenRecipe(null)} />
      {swapRequest && plan && (
        <SwapModal
          day={swapRequest.day}
          slot={swapRequest.slot}
          currentRecipe={plan[swapRequest.day][swapRequest.slot]}
          style={profile.style}
          onPick={handlePickSwap}
          onClose={() => setSwapRequest(null)}
        />
      )}
      {showSettings && profile && (
        <SettingsModal
          profile={profile}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
          onResetAll={handleResetAll}
        />
      )}
    </div>
  );
}
