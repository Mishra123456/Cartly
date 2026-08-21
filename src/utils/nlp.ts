import { NLPResult } from '../types';
import { useProductStore } from '../store/useProductStore';

const dictionary: Record<string, string> = {
  'doodh': 'milk', 'dudh': 'milk', 'seb': 'apple', 'aam': 'mango',
  'pani': 'water', 'chawal': 'rice', 'atta': 'flour', 'tel': 'oil',
  'pyaz': 'onion', 'pyaaz': 'onion', 'tamatar': 'tomato', 'palak': 'spinach',
  'kela': 'banana', 'anda': 'egg', 'ande': 'egg', 'makhan': 'butter',
  'dahi': 'yogurt', 'namkeen': 'chips',
  'chahiye': 'need', 'chahie': 'need', 'karo': '', 'kar do': '',
  'hata do': 'remove', 'hatao': 'remove', 'hata': 'remove', 'nikalo': 'remove', 'nikal': 'remove',
  'dhundho': 'find', 'dikhao': 'show', 'dikha': 'show',
  'mujhe': 'i need', 'muje': 'i need',
  'aur': 'and', 'ka': 'of', 'ki': 'of', 'ke': 'of',
};

const numberWords: Record<string, number> = {
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'half': 0.5, 'a': 1,
  'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'paanch': 5,
  'panch': 5, 'chhe': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10,
};



export function normalizeText(text: string): string {
  let normalized = text.toLowerCase().replace(/[.,!?&"']/g, '').replace(/\s+/g, ' ');

  const multiWordKeys = Object.keys(dictionary).filter(k => k.includes(' ')).sort((a, b) => b.length - a.length);
  multiWordKeys.forEach(key => {
    normalized = normalized.replace(new RegExp(key, 'g'), dictionary[key]);
  });

  const singleWordKeys = Object.keys(dictionary).filter(k => !k.includes(' '));
  singleWordKeys.forEach(key => {
    normalized = normalized.replace(new RegExp(`\\b${key}\\b`, 'g'), dictionary[key]);
  });

  Object.keys(numberWords).forEach(key => {
    normalized = normalized.replace(new RegExp(`\\b${key}\\b`, 'g'), numberWords[key].toString());
  });

  return normalized.trim();
}

function extractQuantity(text: string): { quantity?: number; unit?: string } {
  const qtyUnitMatch = text.match(/(\d+(?:\.\d+)?)\s*(bottle|packet|piece|kg|kilo|litre|liter|bag|carton|dozen|cup|tube|box|bar|bunch)s?\b/);
  if (qtyUnitMatch) return { quantity: parseFloat(qtyUnitMatch[1]), unit: qtyUnitMatch[2] };

  const qtyMatch = text.match(/\b(\d+(?:\.\d+)?)\b/);
  if (qtyMatch) return { quantity: parseFloat(qtyMatch[1]) };

  return {};
}

function extractPrice(text: string): { priceMin?: number; priceMax?: number } {
  const underMatch = text.match(/(?:under|below|less than|within)\s*₹?\s*(\d+)/);
  if (underMatch) return { priceMax: parseInt(underMatch[1], 10) };

  const betweenMatch = text.match(/between\s*₹?\s*(\d+)\s*(?:and|to|-)\s*₹?\s*(\d+)/);
  if (betweenMatch) return { priceMin: parseInt(betweenMatch[1], 10), priceMax: parseInt(betweenMatch[2], 10) };

  return {};
}

function extractBudget(text: string): number | undefined {
  const match = text.match(/\b(?:set|my)?\s*budget\s*(?:to|is)?\s*(?:₹|rs|rupees)?\s*(\d+)/i);
  if (match) return parseInt(match[1], 10);
  return undefined;
}

function extractBrand(text: string): string | undefined {
  const products = useProductStore.getState().products;
  const brands = [...new Set(products.map(p => p.brand.toLowerCase()))];
  for (const brand of brands) {
    if (brand && text.includes(brand)) return brand;
  }
  return undefined;
}

function matchProduct(text: string): string | undefined {
  const products = useProductStore.getState().products;
  if (!products || products.length === 0) return undefined;

  const t = text.toLowerCase();

  // 1. Check brand match (e.g. "sensodyne", "colgate", "amul", "dettol", "dove")
  for (const p of products) {
    if (p.brand && t.includes(p.brand.toLowerCase())) {
      return p.id;
    }
  }

  // 2. Full name containment check (e.g. "rapid relief toothpaste" or "almond milk")
  for (const p of products) {
    const pName = p.name.toLowerCase();
    if (t.includes(pName) || pName.includes(t)) return p.id;
  }

  // 3. Token keyword check (e.g. "toothpaste" -> "Rapid Relief Toothpaste", "milk" -> "Almond Milk")
  const stopWords = new Set(['add', 'put', 'buy', 'need', 'want', 'get', 'find', 'search', 'show', 'bottle', 'packet', 'piece', 'kg', 'litre']);
  const words = t.split(/\s+/).filter(w => w.length >= 3 && !stopWords.has(w));

  for (const word of words) {
    for (const p of products) {
      const pName = p.name.toLowerCase();
      const pBrand = (p.brand || '').toLowerCase();
      const tags = (p.tags || []).map(tag => tag.toLowerCase());
      if (pName.includes(word) || pBrand.includes(word) || tags.some(tag => tag.includes(word))) {
        return p.id;
      }
    }
  }

  return undefined;
}

export function parseIntent(text: string): NLPResult {
  const normalized = normalizeText(text);

  const result: NLPResult = {
    intent: 'UNKNOWN',
    rawText: text,
  };

  const { quantity, unit } = extractQuantity(normalized);
  if (quantity !== undefined && quantity > 0) result.quantity = quantity;
  if (unit) result.unit = unit;

  const priceInfo = extractPrice(normalized);
  if (priceInfo.priceMin) result.priceMin = priceInfo.priceMin;
  if (priceInfo.priceMax) result.priceMax = priceInfo.priceMax;

  const brand = extractBrand(normalized);
  if (brand) result.brand = brand;

  const productId = matchProduct(normalized);
  if (productId) result.product = productId;

  const budgetAmount = extractBudget(normalized);
  if (budgetAmount !== undefined) result.budgetAmount = budgetAmount;

  // --- Optimization detection ---
  if (/\b(optimize|optimise|save money|save me money|cheaper|cheaper options|cheaper alternatives|make cheaper)\b/i.test(normalized)) {
    result.intent = 'OPTIMIZE_CART';
  }
  // --- Generic Recipe / Dish detection ---
  const recipeQueryMatch = normalized.match(/(?:recipe|ingredients)\s+(?:for|of)\s+(.+)/i) ||
                           normalized.match(/(?:i want to|how to|can you)?\s*(?:cook|make|build|bake|prepare)\s+(?:a|an|some)?\s*(.+)/i);

  if (recipeQueryMatch && recipeQueryMatch[1]) {
    const dish = recipeQueryMatch[1].trim();
    // Exclude basic commands like "a list" or "to cart"
    if (!/\b(list|cart|item|budget|search|find)\b/i.test(dish)) {
      result.intent = 'COOK_RECIPE';
      result.recipeName = dish;
    }
  }
  // --- Existing intent matching ---
  else if (budgetAmount !== undefined || (normalized.includes('budget') && normalized.includes('set'))) {
    result.intent = 'SET_BUDGET';
  } else if (/\b(alternative|alternatives|substitute|substitutes|instead of|replacement|replace)\b/.test(normalized)) {
    result.intent = 'GET_SUBSTITUTES';
  } else if (/\b(clear|empty)\b.*\b(list|cart|everything)\b/.test(normalized)) {
    result.intent = 'CLEAR_LIST';
  } else if (/\b(remove|delete|take off|take out|don't need|dont need)\b/.test(normalized)) {
    result.intent = 'REMOVE_ITEM';
  } else if (/\b(change|update|make|set)\b.*\b(to|quantity)\b/.test(normalized)) {
    result.intent = 'UPDATE_QUANTITY';
  } else if (result.priceMax || result.priceMin) {
    result.intent = 'FILTER_PRODUCTS';
  } else if (/\b(find|search|show|look|browse)\b/.test(normalized) && !(/\b(list|my list)\b/.test(normalized))) {
    result.intent = 'SEARCH_PRODUCT';
  } else if (/\b(show|open|view|what)\b.*\b(list|cart)\b/.test(normalized)) {
    result.intent = 'SHOW_LIST';
  } else if (/\b(add|put|buy|need|want|remember|get)\b/.test(normalized)) {
    result.intent = 'ADD_ITEM';
  } else if (productId) {
    result.intent = 'ADD_ITEM';
  }

  if (result.intent === 'ADD_ITEM' && !result.product) {
    if (result.quantity && !result.product) {
      result.intent = 'UNKNOWN';
    } else {
      result.intent = 'UNKNOWN';
    }
  }

  if (result.intent === 'REMOVE_ITEM' && !result.product) {
    result.intent = 'UNKNOWN';
  }

  if (result.quantity !== undefined && result.quantity <= 0) {
    result.quantity = undefined;
  }

  return result;
}
