import { NLPResult, NLPItem, Product } from '../types';
import { useProductStore } from '../store/useProductStore';

const dictionary: Record<string, string> = {
  // Produce / Fruits
  'seb': 'apple', 'seba': 'apple', 'aam': 'mango',
  'kela': 'banana', 'kele': 'banana',
  'angur': 'grapes', 'angoor': 'grapes', 'draksh': 'grapes',
  'santre': 'orange', 'santara': 'orange', 'mosambi': 'sweet lime',
  'anar': 'pomegranate', 'papita': 'papaya', 'tarbooj': 'watermelon',
  'amrood': 'guava', 'chikoo': 'sapodilla',

  // Vegetables
  'pyaz': 'onion', 'pyaaz': 'onion', 'kanda': 'onion',
  'tamatar': 'tomato', 'tamater': 'tomato',
  'palak': 'spinach', 'saag': 'spinach',
  'aloo': 'potato', 'alu': 'potato', 'batata': 'potato',
  'adrak': 'ginger', 'lahsun': 'garlic', 'lasan': 'garlic',
  'mirch': 'chilli', 'mirchi': 'chilli', 'hari mirch': 'green chilli',
  'gajar': 'carrot', 'mooli': 'radish', 'gobhi': 'cauliflower',
  'kheera': 'cucumber', 'kakdi': 'cucumber', 'nimbu': 'lemon',
  'matar': 'peas', 'bhindi': 'okra', 'baingan': 'eggplant',

  // Dairy & Pantry
  'doodh': 'milk', 'dudh': 'milk', 'gaay ka doodh': 'milk',
  'dahi': 'yogurt', 'curd': 'yogurt',
  'makhan': 'butter', 'makkhan': 'butter', 'ghee': 'ghee',
  'paneer': 'paneer', 'chhena': 'paneer',
  'anda': 'egg', 'ande': 'egg', 'egg': 'egg', 'eggs': 'egg',
  'chawal': 'rice', 'chaawal': 'rice', 'basmati': 'rice',
  'atta': 'flour', 'aata': 'flour', 'gehu': 'wheat', 'maida': 'flour',
  'tel': 'oil', 'sarson tel': 'oil', 'refined': 'oil',
  'namkeen': 'chips', 'biscuit': 'biscuit', 'mithai': 'sweet',
  'chai': 'tea', 'patti': 'tea', 'chaay': 'tea', 'coffee': 'coffee',
  'pani': 'water', 'paani': 'water',
  'chini': 'sugar', 'cheeni': 'sugar', 'shakkar': 'sugar', 'namak': 'salt',
  'dal': 'lentils', 'daal': 'lentils',

  // Units
  'kilo': 'kg', 'kilos': 'kg', 'kilogram': 'kg', 'kilograms': 'kg',
  'darjan': 'dozen', 'dastae': 'dozen',
  'pau': '250g', 'aadha kilo': '500g',

  // Intent helpers
  'chahiye': 'need', 'chahie': 'need', 'karo': '', 'kar do': '',
  'daal do': 'add', 'daalo': 'add', 'jodo': 'add',
  'hata do': 'remove', 'hatao': 'remove', 'hata': 'remove', 'nikalo': 'remove', 'nikal': 'remove',
  'dhundho': 'find', 'dikhao': 'show', 'dikha': 'show',
  'mujhe': 'i need', 'muje': 'i need',
  'aur': 'and', 'tatha': 'and', 'bhi': 'and', 'saath': 'and',
  'ka': 'of', 'ki': 'of', 'ke': 'of',
};

const numberWords: Record<string, number> = {
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'half': 0.5, 'a': 1, 'an': 1,
  'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'chaar': 4, 'paanch': 5,
  'panch': 5, 'chhe': 6, 'che': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10,
  'gyarah': 11, 'barah': 12, 'bees': 20, 'pachaas': 50, 'sau': 100,
};

export function normalizeText(text: string): string {
  let normalized = text.toLowerCase().replace(/[.,!?&"']/g, ' ').replace(/\s+/g, ' ');

  const multiWordKeys = Object.keys(dictionary).filter(k => k.includes(' ')).sort((a, b) => b.length - a.length);
  multiWordKeys.forEach(key => {
    normalized = normalized.replace(new RegExp(`\\b${key}\\b`, 'g'), dictionary[key]);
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
  const qtyUnitMatch = text.match(/(\d+(?:\.\d+)?)\s*(bottle|packet|piece|kg|kilo|litre|liter|bag|carton|dozen|cup|tube|box|bar|bunch)s?\b/i);
  if (qtyUnitMatch) return { quantity: parseFloat(qtyUnitMatch[1]), unit: qtyUnitMatch[2].toLowerCase() };

  const qtyMatch = text.match(/\b(\d+(?:\.\d+)?)\b/);
  if (qtyMatch) return { quantity: parseFloat(qtyMatch[1]) };

  return {};
}

function extractPrice(text: string): { priceMin?: number; priceMax?: number } {
  const underMatch = text.match(/(?:under|below|less than|within)\s*₹?\s*(\d+)/i);
  if (underMatch) return { priceMax: parseInt(underMatch[1], 10) };

  const betweenMatch = text.match(/between\s*₹?\s*(\d+)\s*(?:and|to|-)\s*₹?\s*(\d+)/i);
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
    if (brand && brand !== 'generic' && brand !== 'apple' && text.includes(brand)) return brand;
  }
  return undefined;
}

// Categories of grocery / produce vs electronics / beauty
const GROCERY_CATEGORIES = new Set(['Produce', 'Dairy', 'Bakery', 'Beverages', 'Snacks', 'Meat', 'Household', 'Personal Care', 'Pantry', 'Frozen']);
const TECH_CATEGORIES = new Set(['laptops', 'smartphones', 'electronics', 'furniture', 'automotive', 'motorcycle', 'lighting']);

/**
 * Intelligent product scoring to avoid collisions (e.g. Fruit "Apple" vs Tech Brand "Apple MacBook")
 */
function scoreProductMatch(product: Product, queryText: string, unit?: string): number {
  const pName = product.name.toLowerCase();
  const pBrand = (product.brand || '').toLowerCase();
  const pCat = product.category;
  const tags = (product.tags || []).map(t => t.toLowerCase());

  let score = 0;
  const queryWords = queryText.toLowerCase().split(/\s+/).filter(w => w.length >= 2 && !['add', 'put', 'buy', 'need', 'want', 'get', 'kilo', 'kg', 'litre', 'liter', 'and'].includes(w));

  // 1. Exact full product name match
  if (pName === queryText || queryText.includes(pName)) {
    score += 150;
  }

  // 2. Unit context check (e.g., if user specified "kg" or "litre", penalize laptops/phones)
  if (unit === 'kg' || unit === 'litre' || unit === 'dozen' || unit === 'bunch') {
    if (TECH_CATEGORIES.has(pCat.toLowerCase())) {
      score -= 300; // Heavily penalize laptops for kg/litres
    }
    if (GROCERY_CATEGORIES.has(pCat)) {
      score += 40;
    }
  }

  // 3. Fruit / Produce keyword collision guard: "apple", "mango", "orange"
  const isFruitQuery = queryWords.some(w => ['apple', 'apples', 'seb', 'grapes', 'grape', 'angur', 'mango', 'banana', 'orange'].includes(w));
  if (isFruitQuery) {
    if (pCat === 'Produce') score += 100;
    if (pCat.toLowerCase() === 'laptops' || pCat.toLowerCase() === 'smartphones') {
      score -= 300; // Block Apple laptops when asking for apples/fruits!
    }
  }

  // 4. Exact tag match
  for (const word of queryWords) {
    if (tags.includes(word)) {
      score += 80;
    }
    if (pName.includes(word)) {
      score += 60;
    }
    // Only boost brand if brand is not common noun colliding with query word (like Apple brand)
    if (pBrand === word && word !== 'apple') {
      score += 40;
    }
  }

  // 5. Category boost
  if (GROCERY_CATEGORIES.has(pCat)) {
    score += 10;
  }

  return score;
}

function matchProduct(text: string, unit?: string): string | undefined {
  const products = useProductStore.getState().products;
  if (!products || products.length === 0) return undefined;

  let bestProduct: Product | null = null;
  let highestScore = 0;

  for (const p of products) {
    const score = scoreProductMatch(p, text, unit);
    if (score > highestScore && score >= 40) {
      highestScore = score;
      bestProduct = p;
    }
  }

  return bestProduct ? bestProduct.id : undefined;
}

/**
 * Split text into distinct item clauses (e.g. "10 kilo seb 10 kilo angur", "2 milk, 1 bread and 5 apples")
 */
function splitIntoItemClauses(text: string): string[] {
  // Replace conjunctions and separators with a clean delimiter
  let cleaned = text
    .replace(/\s+(?:and|aur|plus|\+|\&)\s+/gi, ' | ')
    .replace(/,\s*/g, ' | ')
    .replace(/\s+with\s+/gi, ' | ');

  // Look for consecutive number patterns like "10 kg apple 10 kg grapes" or "2 milk 3 bread"
  cleaned = cleaned.replace(/([a-zA-Z\u0900-\u097F]+)\s+(\d+(?:\.\d+)?\s*(?:kg|kilo|litre|liter|packet|bottle|dozen|cup|piece|bag|carton)?\s+[a-zA-Z\u0900-\u097F]+)/g, '$1 | $2');

  const rawSegments = cleaned.split('|').map(s => s.trim()).filter(s => s.length > 0);
  return rawSegments;
}

export function parseIntent(text: string): NLPResult {
  const normalized = normalizeText(text);

  const result: NLPResult = {
    intent: 'UNKNOWN',
    rawText: text,
  };

  const budgetAmount = extractBudget(normalized);
  if (budgetAmount !== undefined) result.budgetAmount = budgetAmount;

  // 1. Optimization detection
  if (/\b(optimize|optimise|save money|save me money|cheaper|cheaper options|cheaper alternatives|make cheaper)\b/i.test(normalized)) {
    result.intent = 'OPTIMIZE_CART';
    return result;
  }

  // 2. Generic Recipe / Dish detection
  const recipeQueryMatch = normalized.match(/(?:recipe|ingredients)\s+(?:for|of)\s+(.+)/i) ||
                           normalized.match(/(?:i want to|how to|can you)?\s*(?:cook|make|build|bake|prepare)\s+(?:a|an|some)?\s*(.+)/i);

  if (recipeQueryMatch && recipeQueryMatch[1]) {
    const dish = recipeQueryMatch[1].trim();
    if (!/\b(list|cart|item|budget|search|find)\b/i.test(dish)) {
      result.intent = 'COOK_RECIPE';
      result.recipeName = dish;
      return result;
    }
  }

  // 3. Clear List
  if (/\b(clear|empty)\b.*\b(list|cart|everything|sab)\b/i.test(normalized)) {
    result.intent = 'CLEAR_LIST';
    return result;
  }

  // 4. Show List
  if (/\b(show|open|view|what)\b.*\b(list|cart)\b/i.test(normalized)) {
    result.intent = 'SHOW_LIST';
    return result;
  }

  // 5. Set Budget
  if (budgetAmount !== undefined || (normalized.includes('budget') && normalized.includes('set'))) {
    result.intent = 'SET_BUDGET';
    return result;
  }

  // 6. Substitutes
  if (/\b(alternative|alternatives|substitute|substitutes|instead of|replacement|replace)\b/i.test(normalized)) {
    const { unit } = extractQuantity(normalized);
    result.intent = 'GET_SUBSTITUTES';
    result.product = matchProduct(normalized, unit);
    return result;
  }

  // 7. Multi-Item Check for Adding or Removing
  const segments = splitIntoItemClauses(normalized);
  const products = useProductStore.getState().products;

  const parsedItems: NLPItem[] = [];
  for (const seg of segments) {
    const segClean = seg.replace(/\b(add|put|buy|need|want|get|hata|hatao|remove|delete|take off)\b/gi, '').trim();
    const { quantity, unit } = extractQuantity(segClean);
    const prodId = matchProduct(segClean, unit);
    if (prodId) {
      const prod = products.find(p => p.id === prodId);
      parsedItems.push({
        product: prodId,
        quantity: quantity || 1,
        unit: unit || prod?.unit || 'item',
        name: prod?.name || 'Item',
      });
    }
  }

  const isRemove = /\b(remove|delete|take off|take out|don't need|dont need|hata|nikalo)\b/i.test(normalized);

  if (parsedItems.length > 1) {
    result.intent = isRemove ? 'REMOVE_ITEM' : 'ADD_ITEM';
    result.items = parsedItems;
    result.product = parsedItems[0].product;
    result.quantity = parsedItems[0].quantity;
    result.unit = parsedItems[0].unit;
    return result;
  }

  // Single Item Fallback
  const { quantity, unit } = extractQuantity(normalized);
  if (quantity !== undefined && quantity > 0) result.quantity = quantity;
  if (unit) result.unit = unit;

  const priceInfo = extractPrice(normalized);
  if (priceInfo.priceMin) result.priceMin = priceInfo.priceMin;
  if (priceInfo.priceMax) result.priceMax = priceInfo.priceMax;

  const brand = extractBrand(normalized);
  if (brand) result.brand = brand;

  const productId = matchProduct(normalized, unit);
  if (productId) result.product = productId;

  if (isRemove && productId) {
    result.intent = 'REMOVE_ITEM';
  } else if (/\b(change|update|make|set)\b.*\b(to|quantity)\b/i.test(normalized)) {
    result.intent = 'UPDATE_QUANTITY';
  } else if (result.priceMax || result.priceMin) {
    result.intent = 'FILTER_PRODUCTS';
  } else if (/\b(find|search|show|look|browse)\b/i.test(normalized) && !(/\b(list|my list)\b/i.test(normalized))) {
    result.intent = 'SEARCH_PRODUCT';
  } else if (productId || /\b(add|put|buy|need|want|remember|get)\b/i.test(normalized)) {
    if (productId) {
      result.intent = 'ADD_ITEM';
      const prod = products.find(p => p.id === productId);
      result.items = [{
        product: productId,
        quantity: result.quantity || 1,
        unit: result.unit || prod?.unit || 'item',
        name: prod?.name || 'Item',
      }];
    } else {
      result.intent = 'UNKNOWN';
    }
  }

  return result;
}
