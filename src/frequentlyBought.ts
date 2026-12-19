import { Product } from './types.ts';
import { isProductVisible } from './constants.ts';
import { BESTSELLER_IDS } from './components/ProductCard.tsx';

// Hand-picked "Frequently Bought Together" suggestions. A single jar gets the
// combo that contains it first (the bigger basket), then jars that pair well.
// Combos get the other combos, then gift hampers.
const COMBOS = ['m17', 'm14', 'm16']; // Digestive Combo, Mukhwas Trial Pack, The Family Mukhwas Pack
const COMBO_CONTENTS: Record<string, string[]> = {
  m17: ['m1', 'm11', 'm12', 'm13'],
  m14: ['sf3', 'm1', 'm4'],
  m16: ['m5', 'm2', 'sf3', 'm13', 'm1', 'm4'],
  m15: ['m1', 'm11'],
};

const PAIRS: Record<string, string[]> = {
  m1: ['m11', 'm12', 'm13'],
  m11: ['m1', 'm12', 'm13'],
  m12: ['m13', 'm1', 'm2'],
  m13: ['m12', 'm1', 'm11'],
  m5: ['sf3', 'm4', 'm2'],
  m2: ['m12', 'm5', 'm13'],
  m4: ['m9', 'm5', 'sf3'],
  m9: ['m4', 'm5', 'm8'],
  sf3: ['m5', 'm10', 'm8'],
  m10: ['m8', 'sf3', 'm5'],
  m8: ['m10', 'sf3', 'm5'],
  m3: ['m5', 'm2', 'm10'],
  // combos
  m14: ['m16', 'm17', 'g4', 'g5'],
  m16: ['m17', 'm14', 'g4', 'g5'],
  m17: ['m16', 'm14', 'm15'],
  m15: ['m17', 'm14', 'm16'],
};

/** Up to `limit` suggestions: curated first, then bestsellers / same category, never the product itself, anything out of stock, or anything already in the cart. */
export function getFrequentlyBought(
  product: Product,
  all: Product[],
  cartIds: string[] = [],
  limit = 4,
): Product[] {
  const byId = new Map(all.map(p => [p.id, p]));
  const ok = (p?: Product): p is Product =>
    !!p && p.id !== product.id && isProductVisible(p) && !p.outOfStock && !cartIds.includes(p.id);

  const ids: string[] = [];
  // 1) For a single jar: the combo that contains it (bigger basket).
  const combo = COMBOS.find(c => COMBO_CONTENTS[c]?.includes(product.id));
  if (combo) ids.push(combo);
  // 2) Curated pairings.
  ids.push(...(PAIRS[product.id] ?? []));

  const out: Product[] = [];
  const seen = new Set<string>();
  const add = (p?: Product) => {
    if (ok(p) && !seen.has(p.id) && out.length < limit) { seen.add(p.id); out.push(p); }
  };
  ids.forEach(id => add(byId.get(id)));

  // 3) Fill: same category, bestsellers first, then the rest.
  const sameCategory = all.filter(p => p.category === product.category);
  sameCategory.filter(p => BESTSELLER_IDS.has(p.id)).forEach(add);
  sameCategory.forEach(add);
  // 4) Still short: bestsellers from anywhere.
  all.filter(p => BESTSELLER_IDS.has(p.id)).forEach(add);
  return out;
}
