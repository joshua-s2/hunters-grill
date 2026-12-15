/**
 * Starting catalogue, taken from the original website mockup (script.js).
 * Prices are in GBP major units. `price: null` means "price on request":
 * the storefront shows a WhatsApp enquiry button instead of add to basket.
 *
 * Descriptions, photos and allergens are placeholders until the business
 * supplies final product content.
 */
export type CatalogueCategory = {
  handle: string
  name: string
}

export type CatalogueProduct = {
  title: string
  handle: string
  sku: string
  category: string
  packSize: string
  price: number | null
  description: string
}

export const CATEGORIES: CatalogueCategory[] = [
  { handle: "suya", name: "Suya" },
  { handle: "bbq-poultry", name: "BBQ poultry" },
  { handle: "smoked-meats", name: "Smoked meats" },
  { handle: "party-platters", name: "Party platters" },
  { handle: "favourites", name: "Favourites" },
]

const PLACEHOLDER = "Product description to follow."

export const PRODUCTS: CatalogueProduct[] = [
  { title: "Beef Suya", handle: "beef-suya", sku: "THG-BEEF-SUYA-200G", category: "suya", packSize: "200g", price: 10, description: PLACEHOLDER },
  { title: "Tozo Beef Suya", handle: "tozo-beef-suya", sku: "THG-TOZO-SUYA-200G", category: "suya", packSize: "200g", price: 12, description: PLACEHOLDER },
  { title: "Mutton Suya", handle: "mutton-suya", sku: "THG-MUTTON-SUYA-200G", category: "suya", packSize: "200g", price: 10, description: PLACEHOLDER },
  { title: "Chicken Suya", handle: "chicken-suya", sku: "THG-CHICKEN-SUYA-300G", category: "suya", packSize: "300g", price: 10, description: PLACEHOLDER },
  { title: "BBQ Chicken", handle: "bbq-chicken", sku: "THG-BBQ-CHICKEN-300G", category: "bbq-poultry", packSize: "300g", price: 10, description: PLACEHOLDER },
  { title: "BBQ Turkey Wings", handle: "bbq-turkey-wings", sku: "THG-BBQ-TURKEY-1KG", category: "bbq-poultry", packSize: "1kg", price: 15, description: PLACEHOLDER },
  { title: "Asun", handle: "asun", sku: "THG-ASUN-200G", category: "bbq-poultry", packSize: "200g", price: 12, description: PLACEHOLDER },
  { title: "Smoked Peppered Chicken", handle: "smoked-peppered-chicken", sku: "THG-SMOKED-PEPPERED-CHICKEN", category: "smoked-meats", packSize: "Standard", price: null, description: PLACEHOLDER },
  { title: "Smoked Beef Ribs", handle: "smoked-beef-ribs", sku: "THG-SMOKED-BEEF-RIBS", category: "smoked-meats", packSize: "Standard", price: null, description: PLACEHOLDER },
  { title: "Smoked Lamb Ribs", handle: "smoked-lamb-ribs", sku: "THG-SMOKED-LAMB-RIBS", category: "smoked-meats", packSize: "Standard", price: null, description: PLACEHOLDER },
  { title: "Smoked Oxtail", handle: "smoked-oxtail", sku: "THG-SMOKED-OXTAIL", category: "smoked-meats", packSize: "Standard", price: null, description: PLACEHOLDER },
  { title: "Iṣu Ode – Triple Cooked Yam", handle: "isu-ode-triple-cooked-yam", sku: "THG-ISU-ODE-300G", category: "favourites", packSize: "300g", price: 10, description: PLACEHOLDER },
  { title: "Mixed Meat Grill Party Platter", handle: "mixed-meat-grill-party-platter", sku: "THG-PLATTER-MIXED-MEAT-6KG", category: "party-platters", packSize: "6kg", price: 250, description: PLACEHOLDER },
  { title: "Mixed Poultry Party Platter", handle: "mixed-poultry-party-platter", sku: "THG-PLATTER-MIXED-POULTRY-10KG", category: "party-platters", packSize: "10kg", price: 195, description: PLACEHOLDER },
]
